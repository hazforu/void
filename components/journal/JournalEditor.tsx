import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Animated as RNAnimated,
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform
} from 'react-native';
import PagerView from 'react-native-pager-view';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  Folder,
  Maximize2,
  Minimize2,
  Undo2,
  Redo2,
  List,
  SquareCheck,
  Square,
  ListOrdered,
  Minus,
  Diamond,
  Pin,
  Palette as PaletteIcon
} from 'lucide-react-native';
import Svg, { Path, Circle, Line, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';

import { Palette } from '@/constants/Colors';
import { font, FontFamily, Radius } from '@/constants/Theme';
import { DreamEntry } from '@/constants/JournalStore';
import { FolderItem } from '@/constants/FoldersStore';
import { storage } from '@/services/storage/storageAdapter';
import {
  extractJournalPhotoFilename,
  getJournalPhotosDir,
  resolveJournalPhotoUri
} from '@/utils/media';
import {
  EditorBlock,
  FormatRange,
  ListStyleKind,
  TextSpan,
  TypingOverride,
  applyTextEdit,
  blocksFromEntryData,
  buildSpans,
  detectTypographicListLine,
  findInsertedNewlinePos,
  getActiveFormats,
  getLineRangeAtCursor,
  handleTypographicListEdit,
  legacySnippetsToRanges,
  makeBlockId,
  normalizeRanges,
  serializeBlocksForSave,
  sliceRangesBetween,
  toggleFormat,
  toggleTypographicListAtCursor
} from '@/components/richText';

const STORAGE_KEY_DRAFT = '@void_journal_draft_v1';
const AnimatedPagerView = RNAnimated.createAnimatedComponent(PagerView);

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

function TypographyGlyph({ size = 18, color = '#C7B9AB' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5.5 19L11.2 5H12.8L18.5 19"
        stroke={color}
        strokeWidth={1.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8.4 19L12.6 8.2"
        stroke={color}
        strokeWidth={1.1}
        strokeLinecap="round"
      />
      <Line x1="7.8" y1="14.5" x2="16.2" y2="14.5" stroke={color} strokeWidth={1.45} strokeLinecap="round" />
      <Line x1="4" y1="19" x2="9" y2="19" stroke={color} strokeWidth={1.45} strokeLinecap="round" />
      <Line x1="15.5" y1="19" x2="20" y2="19" stroke={color} strokeWidth={1.45} strokeLinecap="round" />
    </Svg>
  );
}

function renderListMarkerIcon(kind: ListStyleKind, color: string) {
  if (kind === 'numbered') return <ListOrdered size={14} color={color} />;
  if (kind === 'dash') return <Minus size={14} color={color} />;
  if (kind === 'diamond') return <Diamond size={12} color={color} />;
  const square = kind === 'square';
  return <View style={{ width: square ? 8 : 7, height: square ? 8 : 7, borderRadius: square ? 1.5 : 3.5, backgroundColor: color }} />;
}

const PAGE_THEMES: { id: string; label: string; color: string }[] = [
  { id: 'none', label: 'Obsidian', color: '#2B2521' },
  { id: 'amber', label: 'Warm Amber', color: '#E6A95C' },
  { id: 'sage', label: 'Deep Sage', color: '#7EB896' },
  { id: 'rose', label: 'Dusk Rose', color: '#DF7C8E' },
  { id: 'terracotta', label: 'Terracotta', color: '#DF835E' },
  { id: 'ocean', label: 'Twilight Sea', color: '#6DA8C4' },
  { id: 'lavender', label: 'Violet Dusk', color: '#9E8CD8' },
  { id: 'plum', label: 'Velvet Plum', color: '#C87CB6' },
  { id: 'ruby', label: 'Warm Ruby', color: '#D96B6B' },
];

const FONT_OPTIONS: { id: FontFamily; label: string; subtitle: string }[] = [
  { id: 'sans', label: 'Jakarta', subtitle: 'Warm Sans' },
  { id: 'inter', label: 'Inter', subtitle: 'Clean UI Sans' },
  { id: 'serif', label: 'Fraunces', subtitle: 'Editorial Serif' },
  { id: 'lora', label: 'Lora', subtitle: 'Literary Serif' },
  { id: 'mono', label: 'Space Mono', subtitle: 'Typewriter' },
  { id: 'hand', label: 'Caveat', subtitle: 'Handwritten' },
];

const FONT_SIZE_NUMBERS = [13, 14, 15, 16, 17, 18, 20, 22] as const;

const LIST_STYLE_OPTIONS: { id: ListStyleKind; label: string }[] = [
  { id: 'bullet', label: 'Bullet' },
  { id: 'numbered', label: 'Numbered' },
  { id: 'dash', label: 'Dash' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'square', label: 'Square' },
];

const DREAM_MODES = [
  { id: 'lucid', label: 'Lucid', color: '#6DA8C4', Icon: Eye },
  { id: 'happy', label: 'Peaceful', color: '#E6A95C', Icon: Flower2 },
  { id: 'nightmare', label: 'Nightmare', color: '#D96B6B', Icon: CloudMoon },
  { id: 'recurring', label: 'Recurring', color: '#9E8CD8', Icon: RotateCcw },
  { id: 'memories', label: 'Memories', color: '#DF7C8E', Icon: Camera },
  { id: 'surreal', label: 'Surreal', color: '#DF835E', Icon: DoorOpen },
] as const;

function computeLineHeight(size: number, family: FontFamily): number {
  const base = Math.round(size * 1.56);
  return family === 'hand' ? base + 3 : base;
}

function spanTextStyle(span: TextSpan, family: FontFamily, checkedTodo: boolean, accentColor?: string) {
  return {
    ...font(family, span.isBold ? '700' : '400', span.isItalic),
    color: checkedTodo && !span.isHighlight ? '#7D746D' : '#FAF5EE',
    ...(checkedTodo ? { textDecorationLine: 'line-through' as const } : {}),
    ...(span.isHighlight ? { backgroundColor: accentColor ? `${accentColor}44` : 'rgba(212, 163, 115, 0.30)' } : {}),
  };
}

interface EditorDialogAction {
  label: string;
  variant?: 'primary' | 'destructive' | 'secondary';
  onPress: () => void;
}

interface EditorDialogState {
  title: string;
  message: string;
  actions: EditorDialogAction[];
}

export interface JournalEditorSaveData {
  id?: string;
  title: string;
  body: string;
  moodColor?: string;
  fontFamily: FontFamily;
  fontSize?: number;
  photos: (number | string)[];
  formats: FormatRange[];
  dumpSnippets: string[];
  dreamTheme?: DreamEntry['theme'];
  folder?: string;
  pinned?: boolean;
  blocks?: EditorBlock[];
}

interface JournalEditorProps {
  visible: boolean;
  editorType: 'entry' | 'dream' | 'note';
  initialData?: any;
  items?: any[];
  folders: FolderItem[];
  onClose: () => void;
  onSave: (data: JournalEditorSaveData, options?: { keepOpen?: boolean }) => void;
  onDelete?: (id: string) => void;
  onOpenDump: () => void;
  onSendSelectionToDump: (text: string) => void;
}

interface HistorySnapshot {
  blocks: EditorBlock[];
}

interface EditorStateSignatureInput {
  title: string;
  blocks: EditorBlock[];
  themeColor: string;
  fontFamily: FontFamily;
  fontSize: number;
  dreamTheme: DreamEntry['theme'];
  folder: string;
  pinned: boolean;
  dumpSnippets: string[];
}

function buildEditorSignature(input: EditorStateSignatureInput): string {
  return JSON.stringify({
    title: input.title,
    blocks: input.blocks,
    themeColor: input.themeColor,
    fontFamily: input.fontFamily,
    fontSize: input.fontSize,
    dreamTheme: input.dreamTheme,
    folder: input.folder,
    pinned: input.pinned,
    dumpSnippets: input.dumpSnippets,
  });
}

function buildSavePayload(
  id: string | undefined,
  input: EditorStateSignatureInput,
  packed: ReturnType<typeof serializeBlocksForSave>
): JournalEditorSaveData {
  return {
    id,
    title: input.title.trim(),
    body: packed.body,
    moodColor: input.themeColor,
    fontFamily: input.fontFamily,
    fontSize: input.fontSize,
    photos: packed.photos,
    formats: packed.formats,
    dumpSnippets: input.dumpSnippets,
    dreamTheme: input.dreamTheme,
    folder: input.folder,
    pinned: input.pinned,
    blocks: packed.blocks,
  };
}

function isThemeTint(color: string | undefined): color is string {
  return Boolean(
    color &&
    color !== '#2B2521' &&
    color !== '#292522' &&
    color !== Palette.obsidianBorder
  );
}

function parseEntryItem(item: any) {
  const body = item?.preview || item?.body || '';
  const formats =
    item?.formats ??
    legacySnippetsToRanges(
      body,
      item?.highlightSnippets,
      item?.boldSnippets,
      item?.italicSnippets
    );
  const blocks = blocksFromEntryData(
    item?.blocks,
    body,
    formats,
    item?.photos || []
  );
  const title = item?.title && item.title !== 'Untitled' ? item.title : '';
  const themeColor = item?.moodColor || item?.categoryColor || '';
  const ambientColor = isThemeTint(themeColor) ? themeColor : undefined;
  const fontFamily: FontFamily = item?.fontFamily || 'sans';
  const fontSize =
    typeof item?.fontSize === 'number' && item.fontSize >= 12 && item.fontSize <= 26
      ? item.fontSize
      : 16;
  const dreamTheme: DreamEntry['theme'] = item?.theme || 'lucid';
  const folder = item?.folder || '';
  const pinned = Boolean(item?.pinned);
  const dumpSnippets: string[] = item?.dumpSnippets || [];

  return {
    title,
    blocks,
    themeColor,
    ambientColor,
    activeAccent: ambientColor || Palette.warmApricot,
    fontFamily,
    fontSize,
    dreamTheme,
    folder,
    pinned,
    dumpSnippets,
  };
}

interface ReadCanvasProps {
  title: string;
  blocks: EditorBlock[];
  fontFamily: FontFamily;
  fontSize: number;
  ambientColor?: string;
  activeAccent: string;
  dumpSnippets: string[];
  emptyBodyPlaceholder: string;
  editableHints?: boolean;
  titleInputRef?: React.MutableRefObject<any>;
  previewMode: boolean;
  blockInputRefs?: React.MutableRefObject<Record<string, any>>;
  pendingFocusId?: string | null;
  forcedSelection?: { blockId: string; range: { start: number; end: number } } | null;
  syncRevMap?: Record<string, number>;
  firstTextBlockId?: string;
  isBlankCanvas?: boolean;
  onTitleChange?: (text: string) => void;
  onEnterEdit?: (targetId?: string) => void;
  onToggleTodo?: (blockId: string) => void;
  onUnwrapTodo?: (blockId: string) => void;
  onRemoveImage?: (blockId: string) => void;
  onOpenPhoto?: (uri: string | null, blockId: string) => void;
  onOpenDump?: () => void;
  onRemoveDump?: (idx: number) => void;
  onBlockFocus?: (blockId: string) => void;
  onBlockTextChange?: (blockId: string, txt: string) => void;
  onBlockKeyPress?: (blockId: string, ev: any) => void;
  onBlockSelectionChange?: (blockId: string, ev: any) => void;
  onTouchCanvas?: () => void;
  scrollEnabled?: boolean;
}

function EntryCanvasContent({
  title,
  blocks,
  fontFamily,
  fontSize,
  ambientColor,
  activeAccent,
  dumpSnippets,
  emptyBodyPlaceholder,
  editableHints = false,
  titleInputRef,
  previewMode,
  blockInputRefs,
  pendingFocusId,
  forcedSelection,
  syncRevMap,
  firstTextBlockId,
  isBlankCanvas,
  onTitleChange,
  onEnterEdit,
  onToggleTodo,
  onUnwrapTodo,
  onRemoveImage,
  onOpenPhoto,
  onOpenDump,
  onRemoveDump,
  onBlockFocus,
  onBlockTextChange,
  onBlockKeyPress,
  onBlockSelectionChange,
  onTouchCanvas,
  scrollEnabled = true,
}: ReadCanvasProps) {
  const bodyLineHeight = computeLineHeight(fontSize, fontFamily);
  const resolvedFirstTextId =
    firstTextBlockId ?? (blocks.find((b) => b.kind !== 'image')?.id || '');
  const resolvedBlank =
    isBlankCanvas ??
    (blocks.every(
      (b) => (b.kind === 'image' ? b.photo === undefined : !(b.text || '').trim())
    ));

  return (
    <View style={styles.flex1}>
      <ScrollView
        style={styles.editorScroll}
        scrollEnabled={scrollEnabled}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onTouchStart={onTouchCanvas}
      >
        <View style={styles.canvas}>
          {previewMode ? (
            <Pressable
              onPress={onEnterEdit ? () => onEnterEdit('__title__') : undefined}
              disabled={!onEnterEdit}
            >
              <Text style={[styles.titleInput, !title && styles.readPlaceholder]}>
                {title || 'Untitled'}
              </Text>
            </Pressable>
          ) : (
            <TextInput
              ref={titleInputRef}
              style={styles.titleInput}
              placeholder="Title"
              placeholderTextColor="#6E655E"
              value={title}
              onChangeText={onTitleChange}
            />
          )}

          <View style={styles.blocksContainer}>
            {blocks.map((block) => {
              if (block.kind === 'image' && block.photo !== undefined) {
                const uri = resolveJournalPhotoUri(block.photo);
                return (
                  <View key={block.id} style={styles.inlineImageWrap}>
                    <Pressable
                      onPress={
                        onOpenPhoto
                          ? () => onOpenPhoto(typeof uri === 'string' ? uri : null, block.id)
                          : undefined
                      }
                      disabled={!onOpenPhoto}
                      accessibilityLabel="View full screen photo"
                    >
                      <Image
                        source={uri}
                        style={styles.inlineImage}
                        contentFit="cover"
                        transition={150}
                      />
                    </Pressable>
                    {!previewMode && onRemoveImage && (
                      <Pressable
                        style={styles.inlineImageRemoveBtn}
                        onPress={() => onRemoveImage(block.id)}
                        accessibilityLabel="Remove photo"
                      >
                        <X size={14} color="#FAF5EE" />
                      </Pressable>
                    )}
                  </View>
                );
              }

              const textVal = block.text || '';
              const hasInlineFormats = (block.formats || []).length > 0 || dumpSnippets.length > 0;
              const spans = hasInlineFormats ? buildSpans(textVal, block.formats || [], dumpSnippets) : [];
              const isTodo = block.kind === 'todo';
              const isChecked = isTodo && Boolean(block.checked);
              const showHint = resolvedBlank && block.id === resolvedFirstTextId;
              const placeholderText = showHint
                ? emptyBodyPlaceholder
                : isTodo
                  ? 'To-do'
                  : '';
              const shouldAutoFocus =
                editableHints &&
                (pendingFocusId === block.id || block.id === resolvedFirstTextId);

              const sharedTextStyle = [
                font(fontFamily, '400'),
                {
                  fontSize,
                  lineHeight: bodyLineHeight,
                  color: isChecked ? '#7D746D' : '#FAF5EE',
                  textDecorationLine: (isChecked ? 'line-through' : 'none') as 'line-through' | 'none',
                }
              ];
              const spanNodes = hasInlineFormats
                ? spans.map((sp, i) => (
                  <Text key={i} style={spanTextStyle(sp, fontFamily, isChecked, ambientColor)}>
                    {sp.text}
                  </Text>
                ))
                : null;

              const readEmptyBody = !textVal && showHint;

              return (
                <View
                  key={`${block.id}_${syncRevMap?.[block.id] || 0}`}
                  style={[styles.blockRowWrap, isTodo && styles.blockRowIndented]}
                >
                  {isTodo && (
                    <Pressable
                      onPress={onToggleTodo ? () => onToggleTodo(block.id) : undefined}
                      disabled={!onToggleTodo}
                      style={styles.todoCheckboxTouch}
                      hitSlop={6}
                      accessibilityLabel={isChecked ? 'Uncheck item' : 'Check item'}
                    >
                      {isChecked
                        ? <SquareCheck size={19} color={activeAccent} strokeWidth={2.1} />
                        : <Square size={19} color="#8E847B" strokeWidth={1.8} />}
                    </Pressable>
                  )}

                  {previewMode ? (
                    <Pressable
                      style={styles.flex1}
                      onPress={onEnterEdit ? () => onEnterEdit(block.id) : undefined}
                      disabled={!onEnterEdit}
                    >
                      <Text
                        style={[
                          styles.blockReadText,
                          sharedTextStyle,
                          readEmptyBody && styles.readPlaceholder
                        ]}
                      >
                        {spanNodes || (textVal ? textVal : showHint ? emptyBodyPlaceholder : isTodo ? 'To-do' : ' ')}
                      </Text>
                    </Pressable>
                  ) : (
                    <TextInput
                      ref={(r) => {
                        if (!blockInputRefs) return;
                        if (r) blockInputRefs.current[block.id] = r;
                        else delete blockInputRefs.current[block.id];
                      }}
                      style={[styles.blockInput, sharedTextStyle, { minHeight: blocks.length === 1 ? 260 : bodyLineHeight + 6 }]}
                      placeholder={placeholderText}
                      placeholderTextColor="#6E655E"
                      multiline
                      autoFocus={shouldAutoFocus}
                      {...(!hasInlineFormats || Platform.OS === 'web' ? { value: textVal } : {})}
                      onFocus={() => onBlockFocus?.(block.id)}
                      onChangeText={(txt) => onBlockTextChange?.(block.id, txt)}
                      onKeyPress={(ev) => onBlockKeyPress?.(block.id, ev)}
                      onSelectionChange={(ev) => onBlockSelectionChange?.(block.id, ev)}
                      selection={forcedSelection?.blockId === block.id ? forcedSelection.range : undefined}
                      textAlignVertical="top"
                    >
                      {!hasInlineFormats || Platform.OS === 'web' ? null : spanNodes}
                    </TextInput>
                  )}

                  {isTodo && !previewMode && onUnwrapTodo && (
                    <Pressable
                      onPress={() => onUnwrapTodo(block.id)}
                      style={styles.todoUnwrapBtn}
                      hitSlop={6}
                      accessibilityLabel="Remove to-do"
                    >
                      <X size={14} color="#7D746D" />
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>

          {dumpSnippets.length > 0 && (
            <View style={styles.snippetsContainer}>
              {dumpSnippets.map((ds, idx) => (
                <View key={`dump_${idx}`} style={styles.dumpBadge}>
                  <Pressable
                    style={styles.dumpBadgeMain}
                    onPress={onOpenDump}
                    disabled={!onOpenDump}
                    accessibilityLabel="Open Thought Dump"
                  >
                    <Text style={styles.dumpBadgeText} numberOfLines={1}>
                      {ds}
                    </Text>
                    <ThoughtDumpIcon size={12} color={Palette.warmApricot} />
                  </Pressable>
                  {!previewMode && onRemoveDump && (
                    <Pressable
                      style={styles.dumpRemoveBtn}
                      onPress={() => onRemoveDump(idx)}
                      accessibilityLabel="Unlink dump item"
                    >
                      <X size={10} color="#FAF5EE" />
                    </Pressable>
                  )}
                </View>
              ))}
            </View>
          )}

          {previewMode && onEnterEdit && (
            <Pressable
              style={styles.readTapBottomArea}
              onPress={() => onEnterEdit()}
              accessibilityLabel="Tap to edit"
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const AmbientWashLayer = React.memo(function AmbientWashLayer({
  color,
  gradId,
  opacity = 1,
}: {
  color: string;
  gradId: string;
  opacity?: RNAnimated.AnimatedInterpolation<number> | number;
}) {
  return (
    <RNAnimated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.30" />
            <Stop offset="0.5" stopColor={color} stopOpacity="0.17" />
            <Stop offset="1" stopColor={color} stopOpacity="0.10" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gradId})`} />
      </Svg>
    </RNAnimated.View>
  );
});

const PagerSlide = React.memo(function PagerSlide({
  isActive,
  item,
  emptyBodyPlaceholder,
  activeProps,
}: {
  isActive: boolean;
  item: any;
  emptyBodyPlaceholder: string;
  activeProps?: ReadCanvasProps;
}) {
  const parsed = useMemo(() => (isActive ? null : parseEntryItem(item)), [isActive, item]);

  if (isActive && activeProps) {
    return <EntryCanvasContent {...activeProps} />;
  }

  return (
    <EntryCanvasContent
      title={parsed!.title}
      blocks={parsed!.blocks}
      fontFamily={parsed!.fontFamily}
      fontSize={parsed!.fontSize}
      ambientColor={parsed!.ambientColor}
      activeAccent={parsed!.activeAccent}
      dumpSnippets={parsed!.dumpSnippets}
      emptyBodyPlaceholder={emptyBodyPlaceholder}
      previewMode={true}
      scrollEnabled={false}
    />
  );
});

export function JournalEditor({
  visible,
  editorType,
  initialData,
  items,
  folders,
  onClose,
  onSave,
  onDelete,
  onOpenDump,
  onSendSelectionToDump
}: JournalEditorProps) {
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState('');
  const [blocks, setBlocks] = useState<EditorBlock[]>([{ id: 'init_0', kind: 'text', text: '', formats: [] }]);
  const [activeBlockId, setActiveBlockId] = useState<string>('init_0');
  const [themeColor, setThemeColor] = useState<string>('');
  const [fontFamily, setFontFamily] = useState<FontFamily>('sans');
  const [fontSize, setFontSize] = useState<number>(16);
  const [dreamTheme, setDreamTheme] = useState<DreamEntry['theme']>('lucid');
  const [folder, setFolder] = useState<string>('');
  const [pinned, setPinned] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [dumpSnippets, setDumpSnippets] = useState<string[]>([]);
  const [openDropdown, setOpenDropdown] = useState<
    null | 'theme' | 'dream' | 'folder' | 'typography'
  >(null);
  const [openSubPicker, setOpenSubPicker] = useState<null | 'font' | 'list' | 'size'>(null);
  const [toolbarHeight, setToolbarHeight] = useState(96);
  const [lightboxUri, setLightboxUri] = useState<string | null>(null);
  const [lightboxBlockId, setLightboxBlockId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<EditorDialogState | null>(null);
  const [pendingFocusId, setPendingFocusId] = useState<string | null>(null);
  const [syncRevMap, setSyncRevMap] = useState<Record<string, number>>({});
  const [pagerSession, setPagerSession] = useState<{ id: number; items: any[]; initialPage: number }>({
    id: 0,
    items: [],
    initialPage: 0,
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const [selection, setSelection] = useState<{ start: number; end: number }>({ start: 0, end: 0 });
  const [forcedSelection, setForcedSelection] = useState<{ blockId: string; range: { start: number; end: number } } | null>(null);
  const [typingOverride, setTypingOverrideState] = useState<TypingOverride>(null);
  const typingOverrideRef = useRef<TypingOverride>(null);
  const typingAnchorRef = useRef<{ blockId: string; pos: number } | null>(null);
  const selectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const blockInputRefs = useRef<Record<string, any>>({});
  const titleInputRef = useRef<any>(null);
  const snapshotRef = useRef({ title: '', blocksSig: '' });
  const wasVisibleRef = useRef(false);
  const activeIndexRef = useRef(0);
  const localOverridesRef = useRef<Record<string, any>>({});
  const savedSignatureRef = useRef('');
  const autoSaveTimerRef = useRef<any>(null);
  const savedFadeTimerRef = useRef<any>(null);
  const latestDraftRef = useRef<EditorStateSignatureInput & { activeItemId?: string; activeItemRaw?: any }>({
    title: '',
    blocks: [],
    themeColor: '',
    fontFamily: 'sans',
    fontSize: 16,
    dreamTheme: 'lucid',
    folder: '',
    pinned: false,
    dumpSnippets: [],
  });

  const historyRef = useRef<HistorySnapshot[]>([]);
  const historyIdxRef = useRef(0);
  const historyDebounceRef = useRef<any>(null);
  const [historyMeta, setHistoryMeta] = useState({ canUndo: false, canRedo: false });

  const pagerPosAV = useRef(new RNAnimated.Value(0)).current;
  const pagerOffsetAV = useRef(new RNAnimated.Value(0)).current;
  const pagerScrollPos = useRef(RNAnimated.add(pagerPosAV, pagerOffsetAV)).current;
  const handlePagerScroll = useRef(
    RNAnimated.event([{ nativeEvent: { position: pagerPosAV, offset: pagerOffsetAV } }], {
      useNativeDriver: true,
    })
  ).current;

  const trayProgress = useSharedValue(0);

  useEffect(() => {
    trayProgress.value = withTiming(openDropdown === 'typography' ? 1 : 0, {
      duration: 210,
      easing: Easing.out(Easing.cubic),
    });
  }, [openDropdown, trayProgress]);

  const trayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: trayProgress.value,
    transform: [{ translateY: (1 - trayProgress.value) * 18 }],
  }));

  const cloneBlocks = (list: EditorBlock[]): EditorBlock[] =>
    list.map((b) => ({
      ...b,
      formats: Array.isArray(b.formats) ? b.formats.map((f) => ({ ...f })) : [],
    }));

  const syncHistoryMeta = () => {
    setHistoryMeta({
      canUndo: historyIdxRef.current > 0,
      canRedo: historyIdxRef.current < historyRef.current.length - 1,
    });
  };

  const resetHistory = (initBlocks: EditorBlock[]) => {
    if (historyDebounceRef.current) clearTimeout(historyDebounceRef.current);
    historyRef.current = [{ blocks: cloneBlocks(initBlocks) }];
    historyIdxRef.current = 0;
    syncHistoryMeta();
  };

  const pushHistoryNow = (nextBlocks: EditorBlock[]) => {
    if (historyDebounceRef.current) {
      clearTimeout(historyDebounceRef.current);
      historyDebounceRef.current = null;
    }
    const serializedNext = JSON.stringify(nextBlocks);
    const cur = historyRef.current[historyIdxRef.current];
    if (cur && JSON.stringify(cur.blocks) === serializedNext) {
      return;
    }
    const sliced = historyRef.current.slice(0, historyIdxRef.current + 1);
    sliced.push({ blocks: cloneBlocks(nextBlocks) });
    if (sliced.length > 60) sliced.shift();
    historyRef.current = sliced;
    historyIdxRef.current = sliced.length - 1;
    syncHistoryMeta();
  };

  const scheduleHistoryPush = (nextBlocks: EditorBlock[]) => {
    if (historyDebounceRef.current) clearTimeout(historyDebounceRef.current);
    historyDebounceRef.current = setTimeout(() => {
      pushHistoryNow(nextBlocks);
    }, 450);
  };

  const setTypingOverride = (val: TypingOverride) => {
    typingOverrideRef.current = val;
    setTypingOverrideState(val);
  };

  const applySelection = (start: number, end = start) => {
    const range = { start, end };
    selectionRef.current = range;
    setSelection(range);
    return range;
  };

  const flashForcedSelection = (blockId: string, range: { start: number; end: number }, ms = 40) => {
    setForcedSelection({ blockId, range });
    setTimeout(() => setForcedSelection(null), ms);
  };

  const focusBlockAt = (blockId: string, cursorPos?: number) => {
    setActiveBlockId(blockId);
    setPendingFocusId(blockId);
    if (cursorPos !== undefined) {
      flashForcedSelection(blockId, applySelection(cursorPos), 50);
    }
    requestAnimationFrame(() => blockInputRefs.current[blockId]?.focus?.());
  };

  const bumpBlockSync = (blockId: string) => {
    setSyncRevMap((prev) => ({ ...prev, [blockId]: (prev[blockId] || 0) + 1 }));
  };

  const getTargetTextBlockIndex = () => {
    let i = blocks.findIndex((b) => b.id === activeBlockId);
    if (i === -1) i = blocks.findIndex((b) => b.kind !== 'image');
    return i !== -1 && blocks[i].kind !== 'image' ? i : -1;
  };

  const cancelAutoSaveDebounce = () => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
  };

  const clearAutoSaveTimers = () => {
    cancelAutoSaveDebounce();
    if (savedFadeTimerRef.current) {
      clearTimeout(savedFadeTimerRef.current);
      savedFadeTimerRef.current = null;
    }
  };

  const applyItemToEditor = (targetItem: any) => {
    clearAutoSaveTimers();
    setSaveStatus('idle');

    if (targetItem) {
      const p = parseEntryItem(targetItem);
      setTitle(p.title);
      setBlocks(p.blocks);
      const firstText = p.blocks.find((b) => b.kind !== 'image');
      setActiveBlockId(firstText ? firstText.id : p.blocks[0].id);
      setThemeColor(p.themeColor);
      setFontFamily(p.fontFamily);
      setFontSize(p.fontSize);
      setDreamTheme(p.dreamTheme);
      setFolder(p.folder);
      setPinned(p.pinned);
      setDumpSnippets(p.dumpSnippets);
      setPreviewMode(Boolean(targetItem.id));
      setFocusMode(false);
      resetHistory(p.blocks);
      if (targetItem.id) {
        savedSignatureRef.current = buildEditorSignature({
          title: p.title,
          blocks: p.blocks,
          themeColor: p.themeColor,
          fontFamily: p.fontFamily,
          fontSize: p.fontSize,
          dreamTheme: p.dreamTheme,
          folder: p.folder,
          pinned: p.pinned,
          dumpSnippets: p.dumpSnippets,
        });
      } else {
        snapshotRef.current = {
          title: p.title,
          blocksSig: JSON.stringify(p.blocks),
        };
      }
    } else {
      let draftTitle = '';
      let draftBlocks: EditorBlock[] | undefined;
      let draftBody = '';
      try {
        const rawDraft = storage.getItem(STORAGE_KEY_DRAFT);
        if (rawDraft) {
          const parsed = JSON.parse(rawDraft);
          if (parsed && parsed.type === editorType) {
            draftTitle = parsed.title || '';
            draftBody = parsed.body || '';
            if (Array.isArray(parsed.blocks) && parsed.blocks.length > 0) {
              draftBlocks = parsed.blocks;
            }
          }
        }
      } catch { }

      const initBlocks = blocksFromEntryData(draftBlocks, draftBody, [], []);
      const initThemeColor = editorType === 'dream' ? DREAM_MODES[0].color : '';
      const initDreamTheme: DreamEntry['theme'] = 'lucid';
      const initFolder = editorType === 'note' ? (folders[0]?.name || 'Ideas') : '';

      setTitle(draftTitle);
      setBlocks(initBlocks);
      setActiveBlockId(initBlocks[0].id);
      setDumpSnippets([]);
      setPreviewMode(false);
      setFocusMode(false);
      setPinned(false);
      setFontSize(16);
      resetHistory(initBlocks);
      setThemeColor(initThemeColor);
      setDreamTheme(initDreamTheme);
      setFolder(initFolder);
      setFontFamily('sans');
    }

    selectionRef.current = { start: 0, end: 0 };
    typingAnchorRef.current = null;
    setSelection({ start: 0, end: 0 });
    setForcedSelection(null);
    setTypingOverride(null);
    setPendingFocusId(null);
    setOpenDropdown(null);
    setOpenSubPicker(null);
    setLightboxUri(null);
    setLightboxBlockId(null);
    setDialog(null);
  };

  useEffect(() => {
    if (!visible) {
      if (wasVisibleRef.current) {
        clearAutoSaveTimers();
        wasVisibleRef.current = false;
        localOverridesRef.current = {};
        setSaveStatus('idle');
        setPagerSession({ id: 0, items: [], initialPage: 0 });
      }
      return;
    }

    if (!wasVisibleRef.current) {
      wasVisibleRef.current = true;
      localOverridesRef.current = {};
      let sessionList: any[];
      let initIdx = 0;

      if (initialData?.id) {
        const baseList = items && items.length > 0 ? items : [initialData];
        const found = baseList.findIndex((it) => it?.id === initialData.id);
        if (found >= 0) {
          sessionList = baseList;
          initIdx = found;
        } else {
          sessionList = [initialData, ...baseList];
          initIdx = 0;
        }
      } else {
        sessionList = [initialData || null];
        initIdx = 0;
      }

      activeIndexRef.current = initIdx;
      pagerPosAV.setValue(initIdx);
      pagerOffsetAV.setValue(0);
      setActiveIndex(initIdx);
      setPagerSession((prev) => ({
        id: prev.id + 1,
        items: sessionList,
        initialPage: initIdx,
      }));
      applyItemToEditor(sessionList[initIdx]);
    }
  }, [visible, initialData, items, editorType]);

  useEffect(() => {
    return () => {
      clearAutoSaveTimers();
    };
  }, []);

  const liveItemsById = useMemo(() => {
    const map = new Map<string, any>();
    (items || []).forEach((it) => {
      if (it?.id) map.set(it.id, it);
    });
    return map;
  }, [items]);

  const currentSessionItem = pagerSession.items[activeIndex] ?? initialData ?? null;
  const activeItem =
    (currentSessionItem?.id &&
      (localOverridesRef.current[currentSessionItem.id] || liveItemsById.get(currentSessionItem.id))) ||
    currentSessionItem;
  const isExistingItem = Boolean(activeItem?.id);

  const serializedPreview = useMemo(() => serializeBlocksForSave(blocks), [blocks]);

  latestDraftRef.current = {
    activeItemId: activeItem?.id,
    activeItemRaw: activeItem,
    title,
    blocks,
    themeColor,
    fontFamily,
    fontSize,
    dreamTheme,
    folder,
    pinned,
    dumpSnippets,
  };

  const writeDraft = () => {
    if (initialData) return;
    if (!title && !serializedPreview.body && serializedPreview.photos.length === 0) return;
    try {
      storage.setItem(
        STORAGE_KEY_DRAFT,
        JSON.stringify({
          type: editorType,
          title,
          body: serializedPreview.body,
          blocks,
          updatedAt: new Date().toISOString()
        })
      );
    } catch { }
  };

  useEffect(() => {
    if (!visible || initialData) return;
    if (!title && !serializedPreview.body && serializedPreview.photos.length === 0) return;
    const t = setTimeout(writeDraft, 600);
    return () => clearTimeout(t);
  }, [title, blocks, visible, initialData, editorType]);

  const clearDraft = () => {
    try {
      storage.removeItem(STORAGE_KEY_DRAFT);
    } catch { }
  };

  const canSave =
    title.trim().length > 0 ||
    serializedPreview.body.trim().length > 0 ||
    serializedPreview.photos.length > 0;

  const commitAutoSave = () => {
    const snap = latestDraftRef.current;
    if (!snap.activeItemId) return;
    const packed = serializeBlocksForSave(snap.blocks);
    const hasContent =
      snap.title.trim().length > 0 ||
      packed.body.trim().length > 0 ||
      packed.photos.length > 0;
    if (!hasContent) return;

    const payload = buildSavePayload(snap.activeItemId, snap, packed);
    savedSignatureRef.current = buildEditorSignature(snap);
    localOverridesRef.current[snap.activeItemId] = {
      ...(snap.activeItemRaw || {}),
      ...payload,
      preview: packed.body,
      categoryColor: snap.themeColor,
      theme: snap.dreamTheme,
      updatedAt: new Date().toISOString(),
    };
    onSave(payload, { keepOpen: true });

    setSaveStatus('saved');
    if (savedFadeTimerRef.current) clearTimeout(savedFadeTimerRef.current);
    savedFadeTimerRef.current = setTimeout(() => {
      savedFadeTimerRef.current = null;
      setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev));
    }, 1500);
  };

  const flushAutoSave = () => {
    if (!activeItem?.id) return;
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
      commitAutoSave();
      return;
    }
    if (buildEditorSignature(latestDraftRef.current) !== savedSignatureRef.current) {
      commitAutoSave();
    }
  };

  useEffect(() => {
    if (!visible || !activeItem?.id) return;
    if (buildEditorSignature(latestDraftRef.current) === savedSignatureRef.current) {
      cancelAutoSaveDebounce();
      setSaveStatus((prev) => (prev === 'saving' ? 'idle' : prev));
      return;
    }
    if (!canSave) {
      cancelAutoSaveDebounce();
      setSaveStatus('idle');
      return;
    }

    if (savedFadeTimerRef.current) {
      clearTimeout(savedFadeTimerRef.current);
      savedFadeTimerRef.current = null;
    }
    setSaveStatus('saving');
    cancelAutoSaveDebounce();
    autoSaveTimerRef.current = setTimeout(() => {
      autoSaveTimerRef.current = null;
      commitAutoSave();
    }, 650);
  }, [
    visible,
    activeItem?.id,
    title,
    blocks,
    themeColor,
    fontFamily,
    fontSize,
    dreamTheme,
    folder,
    pinned,
    dumpSnippets,
    canSave,
  ]);

  const hasUnsavedChanges = initialData
    ? title !== snapshotRef.current.title ||
    pinned !== Boolean(initialData.pinned) ||
    JSON.stringify(blocks) !== snapshotRef.current.blocksSig
    : canSave;

  const handleCloseAttempt = () => {
    if (isExistingItem) {
      flushAutoSave();
      Keyboard.dismiss();
      onClose();
      return;
    }

    if (!hasUnsavedChanges) {
      onClose();
      return;
    }

    if (initialData) {
      setDialog({
        title: 'Discard changes?',
        message: 'Your edits to this page have not been saved.',
        actions: [
          { label: 'Keep editing', variant: 'secondary', onPress: () => setDialog(null) },
          {
            label: 'Discard',
            variant: 'destructive',
            onPress: () => {
              setDialog(null);
              onClose();
            }
          }
        ]
      });
      return;
    }

    setDialog({
      title: 'Unsaved writing',
      message: 'Keep this draft for later or discard it?',
      actions: [
        {
          label: 'Discard',
          variant: 'destructive',
          onPress: () => {
            setDialog(null);
            clearDraft();
            onClose();
          }
        },
        {
          label: 'Keep draft',
          variant: 'primary',
          onPress: () => {
            setDialog(null);
            writeDraft();
            onClose();
          }
        }
      ]
    });
  };

  const handleSave = () => {
    if (!canSave) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
    const packed = serializeBlocksForSave(blocks);
    clearDraft();
    onSave(buildSavePayload(activeItem?.id, latestDraftRef.current, packed));
  };

  const handleSelectPage = (nextIdx: number) => {
    if (nextIdx === activeIndexRef.current) return;
    const target = pagerSession.items[nextIdx];
    if (!target) return;
    flushAutoSave();
    Keyboard.dismiss();
    activeIndexRef.current = nextIdx;
    setActiveIndex(nextIdx);
    const resolved =
      (target.id && (localOverridesRef.current[target.id] || liveItemsById.get(target.id))) ||
      target;
    Haptics.selectionAsync().catch(() => { });
    applyItemToEditor(resolved);
  };

  const imageCount = useMemo(() => blocks.filter((b) => b.kind === 'image').length, [blocks]);

  const handlePickPhoto = async () => {
    if (imageCount >= 4) {
      setDialog({
        title: 'Photo limit reached',
        message: 'You can add up to 4 photos on one page.',
        actions: [{ label: 'Okay', variant: 'primary', onPress: () => setDialog(null) }]
      });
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
        if (sourceUri && imageCount < 4) {
          let persistentUri = sourceUri;
          try {
            const dir = getJournalPhotosDir();
            if (dir) {
              const dirInfo = await FileSystem.getInfoAsync(dir);
              if (!dirInfo.exists) {
                await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
              }
              const filename = extractJournalPhotoFilename(sourceUri);
              const destUri = `${dir}${filename}`;
              await FileSystem.copyAsync({ from: sourceUri, to: destUri });
              persistentUri = filename;
            }
          } catch { }

          const curIdx = blocks.findIndex((b) => b.id === activeBlockId);
          const targetIdx = curIdx >= 0 ? curIdx : blocks.length - 1;
          const curBlock = blocks[targetIdx];
          const imgBlock: EditorBlock = { id: makeBlockId(), kind: 'image', photo: persistentUri };
          let nextFocusId = makeBlockId();
          const nextBlocks = [...blocks];

          if (curBlock && curBlock.kind !== 'image') {
            const txt = curBlock.text || '';
            const fmts = curBlock.formats || [];
            const splitPos = Math.max(0, Math.min(selectionRef.current.start, txt.length));
            const beforeRaw = txt.slice(0, splitPos).replace(/\n+$/, '');
            const afterRaw = txt.slice(splitPos).replace(/^\n+/, '');
            const beforeFmts = sliceRangesBetween(fmts, 0, beforeRaw.length);
            const afterOffset = txt.length - afterRaw.length;
            const afterFmts = sliceRangesBetween(fmts, afterOffset, txt.length);

            if (beforeRaw.length === 0 && afterRaw.length === 0) {
              const afterBlock: EditorBlock = { id: nextFocusId, kind: 'text', text: '', formats: [] };
              nextBlocks.splice(targetIdx, 1, imgBlock, afterBlock);
            } else {
              const updatedCurrent: EditorBlock = {
                ...curBlock,
                text: beforeRaw,
                formats: beforeFmts,
              };
              const afterBlock: EditorBlock = {
                id: nextFocusId,
                kind: 'text',
                text: afterRaw,
                formats: afterFmts,
              };
              nextBlocks.splice(targetIdx, 1, updatedCurrent, imgBlock, afterBlock);
            }
          } else {
            const afterBlock: EditorBlock = { id: nextFocusId, kind: 'text', text: '', formats: [] };
            nextBlocks.splice(targetIdx + 1, 0, imgBlock, afterBlock);
          }

          setBlocks(nextBlocks);
          pushHistoryNow(nextBlocks);
          setOpenDropdown(null);
          focusBlockAt(nextFocusId, 0);
        }
      }
    } catch { }
  };

  const handleRemoveImageBlock = (blockId: string) => {
    Haptics.selectionAsync().catch(() => { });
    const idx = blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    let next = blocks.filter((b) => b.id !== blockId);
    if (next.length === 0 || !next.some((b) => b.kind !== 'image')) {
      const fresh: EditorBlock = { id: makeBlockId(), kind: 'text', text: '', formats: [] };
      next = [...next, fresh];
    }
    setBlocks(next);
    pushHistoryNow(next);
    if (lightboxBlockId === blockId) {
      setLightboxUri(null);
      setLightboxBlockId(null);
    }
    const nearestText = next[Math.max(0, idx - 1)]?.kind !== 'image'
      ? next[Math.max(0, idx - 1)]
      : next.find((b) => b.kind !== 'image');
    if (nearestText) setActiveBlockId(nearestText.id);
  };

  const handleBlockTextChange = (blockId: string, newText: string) => {
    const idx = blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    const block = blocks[idx];
    const oldText = block.text || '';
    if (newText === oldText) return;

    const oldFormats = block.formats || [];

    if (block.kind === 'todo') {
      const nlPos = findInsertedNewlinePos(oldText, newText);
      if (nlPos !== -1) {
        const before = newText.slice(0, nlPos);
        const after = newText.slice(nlPos + 1).replace(/^\n+/, '');

        if (before.trim().length === 0 && after.trim().length === 0) {
          const prevBlock = idx > 0 ? blocks[idx - 1] : null;
          if (prevBlock?.kind === 'todo') {
            const next = [...blocks];
            next[idx] = { ...block, kind: 'text', checked: undefined, text: '', formats: [] };
            setBlocks(next);
            pushHistoryNow(next);
            bumpBlockSync(blockId);
            focusBlockAt(blockId, 0);
          } else {
            bumpBlockSync(blockId);
            focusBlockAt(blockId, 0);
          }
          return;
        }

        const editedAll = applyTextEdit(oldFormats, oldText, newText, typingOverrideRef.current);
        const newItemId = makeBlockId();
        const beforeFormats = sliceRangesBetween(editedAll.ranges, 0, before.length);
        const afterStart = nlPos + 1 + (newText.slice(nlPos + 1).length - after.length);
        const afterFormats = sliceRangesBetween(editedAll.ranges, afterStart, newText.length);

        const currentUpdated: EditorBlock = {
          ...block,
          text: before,
          formats: beforeFormats,
        };
        const nextBlock: EditorBlock = {
          id: newItemId,
          kind: 'todo',
          checked: false,
          text: after,
          formats: afterFormats,
        };
        const next = [...blocks];
        next.splice(idx, 1, currentUpdated, nextBlock);
        setBlocks(next);
        pushHistoryNow(next);
        if (beforeFormats.length > 0) bumpBlockSync(blockId);
        focusBlockAt(newItemId, 0);
        return;
      }

      const editRes = applyTextEdit(oldFormats, oldText, newText, typingOverrideRef.current);
      const next = [...blocks];
      next[idx] = { ...block, text: newText, formats: editRes.ranges };
      setBlocks(next);
      scheduleHistoryPush(next);
      applySelection(editRes.cursor);
      if (typingOverrideRef.current !== null) typingAnchorRef.current = { blockId, pos: editRes.cursor };
      return;
    }

    const listEdit = handleTypographicListEdit(oldFormats, oldText, newText, typingOverrideRef.current);
    const next = [...blocks];
    next[idx] = { ...block, text: listEdit.text, formats: listEdit.ranges };
    setBlocks(next);
    const nextCursor = applySelection(listEdit.cursor);
    if (listEdit.didTransform) {
      pushHistoryNow(next);
      if (listEdit.ranges.length > 0 || oldFormats.length > 0) bumpBlockSync(blockId);
      flashForcedSelection(blockId, nextCursor);
    } else {
      scheduleHistoryPush(next);
    }
    if (typingOverrideRef.current !== null) typingAnchorRef.current = { blockId, pos: listEdit.cursor };
  };

  const unwrapTodoBlock = (blockId: string) => {
    Haptics.selectionAsync().catch(() => { });
    const idx = blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    const block = blocks[idx];
    if (block.kind !== 'todo') return;

    const curText = block.text || '';
    const prev = idx > 0 ? blocks[idx - 1] : null;
    if (curText.length === 0 && prev && prev.kind === 'text') {
      const prevLen = (prev.text || '').length;
      const next = blocks.filter((b) => b.id !== blockId);
      setBlocks(next);
      pushHistoryNow(next);
      focusBlockAt(prev.id, prevLen);
      return;
    }

    const next = [...blocks];
    next[idx] = { ...block, kind: 'text', checked: undefined };
    setBlocks(next);
    pushHistoryNow(next);
    focusBlockAt(blockId, 0);
  };

  const handleBlockKeyPress = (blockId: string, e: any) => {
    if (e?.nativeEvent?.key !== 'Backspace') return;
    const idx = blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    const block = blocks[idx];
    const atStart = selectionRef.current.start === 0 && selectionRef.current.end === 0;
    if (!atStart) return;

    if (block.kind === 'todo') {
      unwrapTodoBlock(blockId);
      return;
    }

    if (block.kind === 'text' && (block.text || '').length === 0 && idx > 0) {
      const prev = blocks[idx - 1];
      if (prev.kind !== 'image') {
        const prevLen = (prev.text || '').length;
        const next = blocks.filter((b) => b.id !== blockId);
        setBlocks(next);
        pushHistoryNow(next);
        focusBlockAt(prev.id, prevLen);
      }
    }
  };

  const handleBlockSelectionChange = (blockId: string, e: any) => {
    const sel = e?.nativeEvent?.selection;
    if (!sel) return;
    if (activeBlockId !== blockId) {
      setActiveBlockId(blockId);
    }
    selectionRef.current = sel;
    setSelection(sel);
    if (
      typingOverrideRef.current !== null &&
      typingAnchorRef.current &&
      (typingAnchorRef.current.blockId !== blockId || typingAnchorRef.current.pos !== sel.start)
    ) {
      typingAnchorRef.current = null;
      setTypingOverride(null);
    }
  };

  const activeBlock = useMemo(
    () => blocks.find((b) => b.id === activeBlockId) || blocks.find((b) => b.kind !== 'image') || blocks[0],
    [blocks, activeBlockId]
  );

  const activeFormats = useMemo(
    () =>
      getActiveFormats(
        activeBlock?.formats || [],
        selection.start,
        selection.end,
        typingOverride
      ),
    [activeBlock, selection, typingOverride]
  );

  const handleToggleFormat = (type: 'bold' | 'italic' | 'highlight') => {
    if (!activeBlock || activeBlock.kind === 'image') return;
    const s = Math.min(selection.start, selection.end);
    const e = Math.max(selection.start, selection.end);
    if (e > s) {
      const nextFormats = toggleFormat(activeBlock.formats || [], type, s, e);
      const next = blocks.map((b) => (b.id === activeBlock.id ? { ...b, formats: nextFormats } : b));
      setBlocks(next);
      pushHistoryNow(next);
      flashForcedSelection(activeBlock.id, { start: s, end: e }, 30);
      blockInputRefs.current[activeBlock.id]?.focus?.();
    } else {
      typingAnchorRef.current = { blockId: activeBlock.id, pos: selectionRef.current.start };
      setTypingOverride({ ...(typingOverride || {}), [type]: !activeFormats[type] });
    }
  };

  const curLineListInfo = useMemo(() => {
    if (!activeBlock || activeBlock.kind !== 'text') return null;
    const { lineText } = getLineRangeAtCursor(activeBlock.text || '', selection.start);
    return detectTypographicListLine(lineText);
  }, [activeBlock, selection.start]);

  const handleToggleTodoMode = () => {
    Haptics.selectionAsync().catch(() => { });
    const idx = getTargetTextBlockIndex();
    if (idx === -1) return;
    const cur = blocks[idx];
    if (cur.kind === 'todo') {
      unwrapTodoBlock(cur.id);
      return;
    }

    const fullText = cur.text || '';
    const fullFormats = cur.formats || [];
    const { lineStart, lineEnd, lineText } = getLineRangeAtCursor(fullText, selectionRef.current.start);
    const listInfo = detectTypographicListLine(lineText);
    const cleanLine = listInfo ? lineText.slice(listInfo.prefixLen) : lineText;
    const cleanStart = lineStart + (listInfo ? listInfo.prefixLen : 0);
    const todoId = makeBlockId();
    const replacement: EditorBlock[] = [];
    if (lineStart > 0) {
      const aboveEnd = lineStart - 1;
      replacement.push({ id: makeBlockId(), kind: 'text', text: fullText.slice(0, aboveEnd), formats: sliceRangesBetween(fullFormats, 0, aboveEnd) });
    }
    replacement.push({ id: todoId, kind: 'todo', checked: false, text: cleanLine, formats: sliceRangesBetween(fullFormats, cleanStart, lineEnd) });
    if (lineEnd < fullText.length) {
      const belowStart = lineEnd + 1;
      replacement.push({ id: makeBlockId(), kind: 'text', text: fullText.slice(belowStart), formats: sliceRangesBetween(fullFormats, belowStart, fullText.length) });
    }

    const next = [...blocks];
    next.splice(idx, 1, ...replacement);
    setBlocks(next);
    pushHistoryNow(next);
    focusBlockAt(todoId, cleanLine.length);
  };

  const handleApplyListStyle = (targetKind: ListStyleKind) => {
    Haptics.selectionAsync().catch(() => { });
    const idx = getTargetTextBlockIndex();
    if (idx === -1) return;
    const cur = blocks[idx];
    const wasTodo = cur.kind === 'todo';
    const curFormats = cur.formats || [];
    const res = toggleTypographicListAtCursor(cur.text || '', curFormats, wasTodo ? 0 : selectionRef.current.start, targetKind);
    const next = [...blocks];
    next[idx] = wasTodo
      ? { id: cur.id, kind: 'text', text: res.text, formats: normalizeRanges(res.ranges, res.text.length) }
      : { ...cur, text: res.text, formats: res.ranges };
    setBlocks(next);
    pushHistoryNow(next);
    if (curFormats.length > 0) bumpBlockSync(cur.id);
    focusBlockAt(cur.id, res.cursor);
  };

  const handleToggleTodoCheck = (blockId: string) => {
    Haptics.selectionAsync().catch(() => { });
    const next = blocks.map((b) =>
      b.id === blockId && b.kind === 'todo' ? { ...b, checked: !b.checked } : b
    );
    setBlocks(next);
    pushHistoryNow(next);
  };

  const stepHistory = (delta: -1 | 1) => {
    const nextIdx = historyIdxRef.current + delta;
    if (nextIdx < 0 || nextIdx >= historyRef.current.length) return;
    Haptics.selectionAsync().catch(() => { });
    historyIdxRef.current = nextIdx;
    const snap = cloneBlocks(historyRef.current[nextIdx].blocks);
    setBlocks(snap);
    setTypingOverride(null);
    if (!snap.some((b) => b.id === activeBlockId)) {
      const firstText = snap.find((b) => b.kind !== 'image');
      if (firstText) setActiveBlockId(firstText.id);
    }
    syncHistoryMeta();
  };

  const hasSelection = Boolean(activeBlock && activeBlock.kind !== 'image' && selection.end > selection.start);
  const selectedSnippet =
    hasSelection && activeBlock ? (activeBlock.text || '').slice(selection.start, selection.end) : '';

  const handleSendSelectionToDump = () => {
    if (!selectedSnippet.trim()) return;
    onSendSelectionToDump(selectedSnippet.trim());
    setDumpSnippets((prev) => [...prev, selectedSnippet.trim()]);
    applySelection(selection.end);
  };

  const wordCount = serializedPreview.body.trim()
    ? serializedPreview.body.trim().split(/\s+/).length
    : 0;
  const readMinutes = wordCount > 0 ? Math.max(1, Math.ceil(wordCount / 200)) : 0;
  const statsLabel = wordCount === 0 ? '0w' : `${wordCount}w · ${readMinutes}m`;

  const dateLabel = useMemo(() => {
    const raw = activeItem?.createdAt ? new Date(activeItem.createdAt) : new Date();
    const d = isNaN(raw.getTime()) ? new Date() : raw;
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }, [activeItem?.createdAt, visible]);

  const enterEditMode = (targetId?: string) => {
    Haptics.selectionAsync().catch(() => { });
    setPreviewMode(false);
    setOpenDropdown(null);
    setOpenSubPicker(null);
    if (targetId === '__title__') {
      setTimeout(() => titleInputRef.current?.focus(), 40);
      return;
    }
    const targetBlockId = targetId || blocks.find((b) => b.kind !== 'image')?.id;
    if (targetBlockId) {
      const blk = blocks.find((b) => b.id === targetBlockId);
      focusBlockAt(targetBlockId, (blk?.text || '').length);
    }
  };

  const finishEditingToView = () => {
    Haptics.selectionAsync().catch(() => { });
    flushAutoSave();
    Keyboard.dismiss();
    setPreviewMode(true);
    setOpenDropdown(null);
    setOpenSubPicker(null);
  };

  const activeDream = DREAM_MODES.find((dm) => dm.id === dreamTheme) || DREAM_MODES[0];
  const ActiveDreamIcon = activeDream.Icon;
  const activeFontMeta = FONT_OPTIONS.find((opt) => opt.id === fontFamily) || FONT_OPTIONS[0];
  const ambientColor = isThemeTint(themeColor) ? themeColor : undefined;
  const activeAccent = ambientColor || Palette.warmApricot;

  const firstTextBlockId = useMemo(
    () => blocks.find((b) => b.kind !== 'image')?.id || '',
    [blocks]
  );

  const isBlankCanvas =
    serializedPreview.body.trim().length === 0 && serializedPreview.photos.length === 0;

  const emptyBodyPlaceholder =
    editorType === 'dream'
      ? 'What happened? Who was there? How did it feel?'
      : editorType === 'note'
        ? 'Start writing...'
        : 'What stayed with you today?';

  const toggleDropdown = (name: 'theme' | 'dream' | 'folder' | 'typography') => {
    setOpenSubPicker(null);
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  const curIsList = curLineListInfo !== null;
  const hasPager = isExistingItem && pagerSession.id > 0 && pagerSession.items.length > 1;

  const activeCanvasProps: ReadCanvasProps = {
    title,
    blocks,
    fontFamily,
    fontSize,
    ambientColor,
    activeAccent,
    dumpSnippets,
    emptyBodyPlaceholder,
    editableHints: !isExistingItem,
    titleInputRef,
    previewMode,
    blockInputRefs,
    pendingFocusId,
    forcedSelection,
    syncRevMap,
    firstTextBlockId,
    isBlankCanvas,
    onTitleChange: setTitle,
    onEnterEdit: isExistingItem ? enterEditMode : undefined,
    onToggleTodo: handleToggleTodoCheck,
    onUnwrapTodo: unwrapTodoBlock,
    onRemoveImage: handleRemoveImageBlock,
    onOpenPhoto: (uri, blockId) => {
      setLightboxUri(uri);
      setLightboxBlockId(blockId);
    },
    onOpenDump,
    onRemoveDump: (idx) => setDumpSnippets((prev) => prev.filter((_, i) => i !== idx)),
    onBlockFocus: (blockId) => {
      setActiveBlockId(blockId);
      if (pendingFocusId === blockId) setPendingFocusId(null);
    },
    onBlockTextChange: handleBlockTextChange,
    onBlockKeyPress: handleBlockKeyPress,
    onBlockSelectionChange: handleBlockSelectionChange,
    onTouchCanvas: () => {
      if (openSubPicker) setOpenSubPicker(null);
      if (openDropdown) setOpenDropdown(null);
    },
  };

  const ambientLayers = useMemo(() => {
    if (!hasPager) {
      return ambientColor
        ? [{ key: 'single', gradId: 'wash_single', color: ambientColor, opacity: 1 as const }]
        : [];
    }
    const start = Math.max(0, activeIndex - 1);
    const end = Math.min(pagerSession.items.length - 1, activeIndex + 1);
    const out: {
      key: string;
      gradId: string;
      color: string;
      opacity: RNAnimated.AnimatedInterpolation<number>;
    }[] = [];

    for (let idx = start; idx <= end; idx++) {
      const slideItem = pagerSession.items[idx];
      const slideKey = slideItem?.id || `slide_${idx}`;
      const color =
        idx === activeIndex
          ? ambientColor
          : (() => {
            const resolved =
              (slideItem?.id &&
                (localOverridesRef.current[slideItem.id] || liveItemsById.get(slideItem.id))) ||
              slideItem;
            const raw = resolved?.moodColor || resolved?.categoryColor;
            return isThemeTint(raw) ? raw : undefined;
          })();
      if (!color) continue;
      out.push({
        key: slideKey,
        gradId: `wash_${slideKey}`,
        color,
        opacity: pagerScrollPos.interpolate({
          inputRange: [idx - 1, idx, idx + 1],
          outputRange: [0, 1, 0],
          extrapolate: 'clamp',
        }),
      });
    }
    return out;
  }, [hasPager, pagerSession.items, activeIndex, ambientColor, liveItemsById, pagerScrollPos]);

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
        <View style={[styles.sheetContainer, { backgroundColor: '#0C0A09' }]}>
          {ambientLayers.map((layer) => (
            <AmbientWashLayer
              key={layer.key}
              gradId={layer.gradId}
              color={layer.color}
              opacity={layer.opacity}
            />
          ))}

          <View
            style={[
              styles.headerRow,
              { paddingTop: Platform.OS === 'ios' ? Math.max(insets.top, 8) : 6 }
            ]}
          >
            {isExistingItem ? (
              <Pressable onPress={handleCloseAttempt} style={styles.headerBackBtn} accessibilityLabel="Back">
                <ChevronLeft size={19} color="#C7B9AB" strokeWidth={2} />
                <Text style={styles.cancelText}>Back</Text>
              </Pressable>
            ) : (
              <Pressable onPress={handleCloseAttempt} style={styles.headerBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            )}

            <View
              pointerEvents="none"
              style={[
                styles.headerTitleOverlay,
                { top: Platform.OS === 'ios' ? Math.max(insets.top, 8) : 6 }
              ]}
            >
              <Text style={styles.headerTitle}>
                {editorType === 'entry' ? 'Daily entry' : editorType === 'dream' ? 'Dream' : 'Note'}
              </Text>
              <Text
                style={[
                  styles.headerDate,
                  saveStatus === 'saving' && styles.headerStatusSaving,
                  saveStatus === 'saved' && styles.headerStatusSaved,
                ]}
              >
                {saveStatus === 'saving'
                  ? 'Saving…'
                  : saveStatus === 'saved'
                    ? 'Saved'
                    : pagerSession.items.length > 1
                      ? `${dateLabel} · ${activeIndex + 1} of ${pagerSession.items.length}`
                      : dateLabel}
              </Text>
            </View>

            <View style={styles.headerActions}>
              {isExistingItem ? (
                <>
                  {Boolean(onDelete) && (
                    <Pressable
                      onPress={() => {
                        clearAutoSaveTimers();
                        if (activeItem?.id && onDelete) {
                          onDelete(activeItem.id);
                        }
                        onClose();
                      }}
                      style={styles.deleteBtn}
                      accessibilityLabel="Delete entry"
                    >
                      <Trash2 size={15} color="#C86658" strokeWidth={1.8} />
                    </Pressable>
                  )}

                  {previewMode ? (
                    <Pressable
                      onPress={() => enterEditMode()}
                      style={[styles.headerIconBtn, styles.headerIconBtnActive]}
                      accessibilityLabel="Edit entry"
                    >
                      <Edit3 size={15} color={activeAccent} strokeWidth={1.9} />
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={finishEditingToView}
                      accessibilityRole="button"
                      accessibilityLabel="Done editing"
                      style={[
                        styles.saveBtn,
                        styles.saveBtnActive,
                        ambientColor ? { backgroundColor: ambientColor } : null
                      ]}
                    >
                      <Text style={styles.saveBtnText}>Done</Text>
                    </Pressable>
                  )}
                </>
              ) : (
                <>
                  <Pressable
                    onPress={() => {
                      setPreviewMode((prev) => !prev);
                      setOpenDropdown(null);
                    }}
                    style={[styles.headerIconBtn, previewMode && styles.headerIconBtnActive]}
                    accessibilityLabel={previewMode ? 'Switch to write mode' : 'Switch to preview mode'}
                  >
                    {previewMode ? (
                      <Edit3 size={15} color={activeAccent} strokeWidth={1.9} />
                    ) : (
                      <Eye size={15} color="#A89E96" strokeWidth={1.9} />
                    )}
                  </Pressable>

                  <Pressable
                    onPress={handleSave}
                    disabled={!canSave}
                    accessibilityRole="button"
                    accessibilityLabel="Save"
                    accessibilityState={{ disabled: !canSave }}
                    style={[
                      styles.saveBtn,
                      canSave ? styles.saveBtnActive : styles.saveBtnDisabled,
                      canSave && ambientColor ? { backgroundColor: ambientColor } : null
                    ]}
                  >
                    <Text style={[styles.saveBtnText, !canSave && styles.saveBtnTextDisabled]}>
                      Save
                    </Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>

          <View style={styles.metaPillRow}>
            {!focusMode && editorType === 'dream' && (
              <Pressable
                style={[
                  styles.metaPill,
                  {
                    borderColor: `${activeDream.color}66`,
                    backgroundColor: `${activeDream.color}22`,
                  },
                  openDropdown === 'dream' && { borderColor: activeDream.color }
                ]}
                onPress={() => toggleDropdown('dream')}
                accessibilityLabel="Choose dream mode"
              >
                <ActiveDreamIcon size={13} color={activeDream.color} strokeWidth={2} />
                <Text style={[styles.metaPillText, { color: '#FAF5EE' }]}>{activeDream.label}</Text>
                <ChevronDown size={13} color="#FAF5EE" />
              </Pressable>
            )}

            {!focusMode && editorType === 'note' && (
              <Pressable
                style={[
                  styles.metaPill,
                  openDropdown === 'folder' && styles.metaPillActive
                ]}
                onPress={() => toggleDropdown('folder')}
                accessibilityLabel="Choose folder"
              >
                <Folder size={13} color={activeAccent} strokeWidth={1.9} />
                <Text style={styles.metaPillText} numberOfLines={1}>
                  {folder || 'No Folder'}
                </Text>
                <ChevronDown size={13} color="#A89E96" />
              </Pressable>
            )}

            {!focusMode && editorType !== 'dream' && (
              <Pressable
                style={[
                  styles.metaPalettePill,
                  ambientColor
                    ? {
                      borderColor: `${ambientColor}88`,
                      backgroundColor: `${ambientColor}28`,
                    }
                    : null,
                  openDropdown === 'theme' && !ambientColor && styles.metaPillActive
                ]}
                onPress={() => toggleDropdown('theme')}
                accessibilityLabel="Choose page theme"
              >
                <PaletteIcon
                  size={15}
                  color={ambientColor ? '#FAF5EE' : '#C7B9AB'}
                  strokeWidth={1.9}
                />
                {ambientColor && (
                  <View style={[styles.metaThemeDot, { backgroundColor: ambientColor }]} />
                )}
                <ChevronDown size={12} color={ambientColor ? '#FAF5EE' : '#A89E96'} />
              </Pressable>
            )}

            <View style={styles.metaRightGroup}>
              {[
                { label: 'Undo', delta: -1 as const, enabled: historyMeta.canUndo, Icon: Undo2 },
                { label: 'Redo', delta: 1 as const, enabled: historyMeta.canRedo, Icon: Redo2 },
              ].map(({ label, delta, enabled, Icon }) => (
                <Pressable
                  key={label}
                  onPress={() => stepHistory(delta)}
                  disabled={!enabled}
                  style={[styles.historyMainBtn, !enabled && styles.historyMainBtnDisabled]}
                  accessibilityLabel={label}
                >
                  <Icon size={13.5} color={enabled ? '#FAF5EE' : '#5E554E'} />
                </Pressable>
              ))}

              <Pressable
                onPress={() => {
                  Haptics.selectionAsync().catch(() => { });
                  setPinned((prev) => !prev);
                }}
                style={[
                  styles.historyMainBtn,
                  pinned && { borderColor: activeAccent, backgroundColor: `${activeAccent}22` }
                ]}
                accessibilityLabel={pinned ? 'Unpin entry' : 'Pin entry'}
              >
                <Pin size={13} color={pinned ? activeAccent : '#A89E96'} strokeWidth={2} />
              </Pressable>

              <Pressable
                style={[styles.metaPill, focusMode && { borderColor: activeAccent, backgroundColor: `${activeAccent}22` }]}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => { });
                  setFocusMode((prev) => !prev);
                  setOpenDropdown(null);
                }}
                accessibilityLabel={focusMode ? 'Exit focus mode' : 'Enter focus mode'}
              >
                {focusMode
                  ? <Minimize2 size={12.5} color={activeAccent} strokeWidth={2} />
                  : <Maximize2 size={12.5} color="#A89E96" strokeWidth={1.9} />}
                <Text style={[styles.metaPillText, focusMode && { color: activeAccent }]}>
                  {focusMode ? 'Focused' : 'Focus'}
                </Text>
              </Pressable>
            </View>
          </View>

          {!focusMode && openDropdown && openDropdown !== 'typography' && (
            <View style={styles.dropdownPanel}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={openDropdown === 'theme' ? styles.paletteRow : styles.pillsRow}
              >
                {openDropdown === 'theme' && PAGE_THEMES.map((th) => {
                  const isSel = th.id === 'none' ? !ambientColor : themeColor === th.color;
                  return (
                    <Pressable
                      key={th.id}
                      style={[styles.colorDot, { backgroundColor: th.color }, isSel && styles.colorDotActive]}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => { });
                        setThemeColor(th.id === 'none' ? '' : th.color);
                        setOpenDropdown(null);
                      }}
                      accessibilityLabel={th.id === 'none' ? 'Default page theme' : `${th.label} page theme`}
                    >
                      {isSel && <Check size={13} color={th.id === 'none' ? '#FAF5EE' : '#0C0A09'} strokeWidth={3} />}
                    </Pressable>
                  );
                })}

                {openDropdown === 'dream' && DREAM_MODES.map((dm) => {
                  const isSel = dreamTheme === dm.id;
                  const ModeIcon = dm.Icon;
                  return (
                    <Pressable
                      key={dm.id}
                      style={[styles.modePill, { borderColor: isSel ? dm.color : `${dm.color}55`, backgroundColor: isSel ? `${dm.color}33` : `${dm.color}14`, borderWidth: isSel ? 1.6 : 1 }]}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => { });
                        setDreamTheme(dm.id);
                        setThemeColor(dm.color);
                        setOpenDropdown(null);
                      }}
                    >
                      <ModeIcon size={14} color={dm.color} strokeWidth={isSel ? 2.2 : 1.7} />
                      <Text style={[styles.modePillText, isSel && { fontWeight: '600' }]}>{dm.label}</Text>
                    </Pressable>
                  );
                })}

                {openDropdown === 'folder' && ['', ...folders.map((f) => f.name)].map((name) => {
                  const isSel = name === '' ? !folder : (folder || '').trim().toLowerCase() === name.trim().toLowerCase();
                  return (
                    <Pressable
                      key={name || '__none__'}
                      style={[styles.folderPill, isSel && styles.folderPillActive]}
                      onPress={() => {
                        setFolder(name);
                        setOpenDropdown(null);
                      }}
                    >
                      <Text style={[styles.folderPillText, isSel && styles.folderPillTextActive]}>
                        {name || 'No Folder'}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {hasPager ? (
            <AnimatedPagerView
              key={`pager_${pagerSession.id}`}
              style={styles.flex1}
              initialPage={pagerSession.initialPage}
              offscreenPageLimit={1}
              scrollEnabled={previewMode && !focusMode && openDropdown === null && !lightboxUri}
              onPageScroll={handlePagerScroll}
              onPageSelected={(e: any) => handleSelectPage(e.nativeEvent.position)}
            >
              {pagerSession.items.map((slideItem, idx) => {
                const slideKey = slideItem?.id || `slide_${idx}`;
                if (Math.abs(idx - activeIndex) > 1) {
                  return <View key={slideKey} style={styles.flex1} />;
                }
                const isActiveSlide = idx === activeIndex;
                const resolvedSlide =
                  isActiveSlide
                    ? undefined
                    : (slideItem?.id &&
                      (localOverridesRef.current[slideItem.id] || liveItemsById.get(slideItem.id))) ||
                    slideItem;
                return (
                  <View key={slideKey} style={styles.flex1}>
                    <PagerSlide
                      isActive={isActiveSlide}
                      item={resolvedSlide}
                      emptyBodyPlaceholder={emptyBodyPlaceholder}
                      activeProps={isActiveSlide ? activeCanvasProps : undefined}
                    />
                  </View>
                );
              })}
            </AnimatedPagerView>
          ) : (
            <View style={styles.flex1}>
              <EntryCanvasContent {...activeCanvasProps} />
            </View>
          )}

          {!previewMode && hasSelection && selectedSnippet.trim().length > 0 && openDropdown !== 'typography' && (
            <Pressable
              onPress={handleSendSelectionToDump}
              accessibilityLabel="Send to Thought Dump"
              style={[
                styles.selectionDumpPill,
                { bottom: Math.max(insets.bottom + 8, 12) + 56 }
              ]}
            >
              <ThoughtDumpIcon size={14} color={activeAccent} />
              <Text style={styles.selectionDumpPillText}>Send to Thought Dump</Text>
            </Pressable>
          )}

          {!previewMode && (
            <View
              style={[
                styles.toolbarDockWrap,
                openDropdown === 'typography' && styles.toolbarDockWrapExpanded,
                { marginBottom: Math.max(insets.bottom + 8, 12) }
              ]}
              onLayout={(e) => {
                const h = Math.round(e.nativeEvent.layout.height);
                if (h > 0 && h !== toolbarHeight) setToolbarHeight(h);
              }}
            >
              <View
                style={[
                  styles.toolbar,
                  openDropdown === 'typography' && styles.toolbarExpanded
                ]}
              >
                {openDropdown === 'typography' && (
                  <Animated.View style={[styles.toolbarExpandedSection, trayAnimatedStyle]}>
                    <View style={styles.toolbarControlsRow}>
                      {[
                        {
                          key: 'font',
                          flex: 1.25,
                          label: activeFontMeta.label,
                          a11y: 'Select font dropdown',
                          active: openSubPicker === 'font',
                          hasChevron: true,
                          textExtra: font(fontFamily, '500'),
                          icon: null,
                          onPress: () => setOpenSubPicker((p) => (p === 'font' ? null : 'font')),
                        },
                        {
                          key: 'list',
                          flex: 1.05,
                          label: curLineListInfo ? LIST_STYLE_OPTIONS.find((o) => o.id === curLineListInfo.kind)?.label || 'List' : 'List',
                          a11y: 'Select list style dropdown',
                          active: curIsList || openSubPicker === 'list',
                          hasChevron: true,
                          isOpen: openSubPicker === 'list',
                          icon: curLineListInfo
                            ? renderListMarkerIcon(curLineListInfo.kind, activeAccent)
                            : <List size={14} color={openSubPicker === 'list' ? activeAccent : '#C7B9AB'} />,
                          onPress: () => setOpenSubPicker((p) => (p === 'list' ? null : 'list')),
                        },
                        {
                          key: 'todo',
                          flex: 0.92,
                          label: 'To-do',
                          a11y: 'To-do checklist',
                          active: activeBlock?.kind === 'todo',
                          hasChevron: false,
                          icon: <SquareCheck size={14} color={activeBlock?.kind === 'todo' ? activeAccent : '#C7B9AB'} strokeWidth={2} />,
                          onPress: () => {
                            setOpenSubPicker(null);
                            handleToggleTodoMode();
                          },
                        },
                        {
                          key: 'size',
                          flex: 0.82,
                          label: String(fontSize),
                          a11y: 'Select font size dropdown',
                          active: openSubPicker === 'size',
                          hasChevron: true,
                          icon: null,
                          onPress: () => setOpenSubPicker((p) => (p === 'size' ? null : 'size')),
                        },
                      ].map((pill) => (
                        <Pressable
                          key={pill.key}
                          style={[styles.expandedPillBtn, { flex: pill.flex }, pill.active && { backgroundColor: `${activeAccent}22`, borderColor: activeAccent }]}
                          onPress={pill.onPress}
                          accessibilityLabel={pill.a11y}
                        >
                          {pill.icon}
                          <Text style={[styles.expandedPillText, pill.textExtra, pill.active && { color: activeAccent }]} numberOfLines={1}>
                            {pill.label}
                          </Text>
                          {pill.hasChevron && (
                            (pill.isOpen ?? pill.active)
                              ? <ChevronUp size={13} color={pill.active ? activeAccent : '#A89E96'} />
                              : <ChevronDown size={13} color={pill.active ? activeAccent : '#A89E96'} />
                          )}
                        </Pressable>
                      ))}
                    </View>

                    <View style={styles.toolbarDivider} />
                  </Animated.View>
                )}

                <View style={styles.toolbarBaseRow}>
                  <View style={styles.toolbarLeft}>
                    <Pressable
                      style={[styles.toolbarBtn, openDropdown === 'typography' && styles.toolbarBtnActive]}
                      onPress={() => toggleDropdown('typography')}
                      accessibilityLabel="Font, list, to-do, and size"
                    >
                      <TypographyGlyph size={18} color={openDropdown === 'typography' ? activeAccent : '#C7B9AB'} />
                    </Pressable>

                    {[
                      { key: 'bold' as const, label: 'Toggle bold', Icon: Bold },
                      { key: 'italic' as const, label: 'Toggle italic', Icon: Italic },
                      { key: 'highlight' as const, label: 'Highlight text', Icon: Highlighter },
                    ].map(({ key, label, Icon }) => (
                      <Pressable
                        key={key}
                        style={[styles.toolbarBtn, activeFormats[key] && styles.toolbarBtnActive]}
                        onPress={() => handleToggleFormat(key)}
                        accessibilityLabel={label}
                      >
                        <Icon size={16} color={activeFormats[key] ? activeAccent : '#C7B9AB'} />
                      </Pressable>
                    ))}

                    <Pressable style={styles.toolbarBtn} onPress={handlePickPhoto} accessibilityLabel="Insert photo at cursor">
                      <ImageIcon size={16} color="#C7B9AB" />
                    </Pressable>
                  </View>

                  <Text style={styles.wordCountText}>{statsLabel}</Text>
                </View>
              </View>
            </View>
          )}

          {!previewMode && openDropdown === 'typography' && openSubPicker !== null && (
            <>
              <Pressable
                style={styles.dropdownBackdropCatcher}
                onPress={() => setOpenSubPicker(null)}
                accessibilityLabel="Dismiss dropdown"
              />
              <View
                style={[
                  styles.floatingDropdownMenu,
                  { bottom: Math.max(insets.bottom + 8, 12) + toolbarHeight + 8 },
                  openSubPicker === 'font'
                    ? styles.floatingDropdownFont
                    : openSubPicker === 'list'
                      ? styles.floatingDropdownList
                      : styles.floatingDropdownSize
                ]}
              >
                <ScrollView style={styles.floatingDropdownScroll} showsVerticalScrollIndicator nestedScrollEnabled keyboardShouldPersistTaps="always">
                  {openSubPicker === 'font' && FONT_OPTIONS.map((opt, idx) => {
                    const isSel = fontFamily === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        style={[styles.dropdownMenuRow, idx < FONT_OPTIONS.length - 1 && styles.dropdownMenuRowDivider, isSel && { backgroundColor: `${activeAccent}22` }]}
                        onPress={() => {
                          Haptics.selectionAsync().catch(() => { });
                          setFontFamily(opt.id);
                          setOpenSubPicker(null);
                        }}
                      >
                        <View style={styles.subDropdownTextWrap}>
                          <Text style={[styles.subDropdownTitle, font(opt.id, '500'), isSel && { color: activeAccent }]}>{opt.label}</Text>
                          <Text style={styles.subDropdownSubtitle}>{opt.subtitle}</Text>
                        </View>
                        {isSel && <Check size={14} color={activeAccent} strokeWidth={2.5} />}
                      </Pressable>
                    );
                  })}

                  {openSubPicker === 'list' && (
                    <>
                      {LIST_STYLE_OPTIONS.map((opt, idx) => {
                        const isSel = curLineListInfo?.kind === opt.id;
                        return (
                          <Pressable
                            key={opt.id}
                            style={[styles.dropdownMenuRow, (idx < LIST_STYLE_OPTIONS.length - 1 || curIsList) && styles.dropdownMenuRowDivider, isSel && { backgroundColor: `${activeAccent}22` }]}
                            onPress={() => {
                              handleApplyListStyle(opt.id);
                              setOpenSubPicker(null);
                            }}
                          >
                            <View style={styles.subDropdownListWrap}>
                              <View style={styles.listDropdownIconSlot}>
                                {renderListMarkerIcon(opt.id, isSel ? activeAccent : '#D6CBC0')}
                              </View>
                              <Text style={[styles.subDropdownListTitle, isSel && { color: activeAccent, fontWeight: '600' }]}>
                                {opt.label}
                              </Text>
                            </View>
                            {isSel && <Check size={14} color={activeAccent} strokeWidth={2.5} />}
                          </Pressable>
                        );
                      })}
                      {curIsList && curLineListInfo && (
                        <Pressable
                          style={[styles.dropdownMenuRow, { justifyContent: 'center' }]}
                          onPress={() => {
                            handleApplyListStyle(curLineListInfo.kind);
                            setOpenSubPicker(null);
                          }}
                        >
                          <Text style={styles.subDropdownRemoveText}>Remove list</Text>
                        </Pressable>
                      )}
                    </>
                  )}

                  {openSubPicker === 'size' && FONT_SIZE_NUMBERS.map((num, idx) => {
                    const isSel = fontSize === num;
                    return (
                      <Pressable
                        key={num}
                        style={[styles.dropdownMenuRow, idx < FONT_SIZE_NUMBERS.length - 1 && styles.dropdownMenuRowDivider, isSel && { backgroundColor: `${activeAccent}22` }]}
                        onPress={() => {
                          Haptics.selectionAsync().catch(() => { });
                          setFontSize(num);
                          setOpenSubPicker(null);
                        }}
                      >
                        <Text style={[styles.subDropdownListTitle, isSel && { color: activeAccent, fontWeight: '600' }]}>
                          {num} px
                        </Text>
                        {isSel && <Check size={14} color={activeAccent} strokeWidth={2.5} />}
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            </>
          )}
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={Boolean(lightboxUri)}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setLightboxUri(null);
          setLightboxBlockId(null);
        }}
      >
        <View style={styles.lightboxBackdrop}>
          <View
            style={[
              styles.lightboxHeader,
              { paddingTop: Platform.OS === 'ios' ? Math.max(insets.top, 14) : 14 }
            ]}
          >
            <Pressable
              onPress={() => {
                setLightboxUri(null);
                setLightboxBlockId(null);
              }}
              style={styles.lightboxIconBtn}
              accessibilityLabel="Close full screen photo"
            >
              <X size={20} color="#FAF5EE" />
            </Pressable>

            {Boolean(lightboxBlockId && !previewMode) && (
              <Pressable
                onPress={() => {
                  if (lightboxBlockId) handleRemoveImageBlock(lightboxBlockId);
                }}
                style={[styles.lightboxIconBtn, { backgroundColor: 'rgba(200,102,88,0.2)' }]}
                accessibilityLabel="Delete photo"
              >
                <Trash2 size={18} color="#E06D5E" />
              </Pressable>
            )}
          </View>

          {lightboxUri && (
            <Image
              source={lightboxUri}
              style={styles.lightboxImage}
              contentFit="contain"
              transition={150}
            />
          )}
        </View>
      </Modal>

      <Modal
        visible={Boolean(dialog)}
        transparent
        animationType="fade"
        onRequestClose={() => setDialog(null)}
      >
        <View style={styles.dialogOverlay}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>{dialog?.title}</Text>
            <Text style={styles.dialogMessage}>{dialog?.message}</Text>
            <View style={styles.dialogActionsRow}>
              {dialog?.actions.map((act, idx) => (
                <Pressable
                  key={idx}
                  onPress={act.onPress}
                  style={[
                    styles.dialogBtn,
                    act.variant === 'primary'
                      ? { backgroundColor: activeAccent }
                      : act.variant === 'destructive'
                        ? styles.dialogBtnDestructive
                        : styles.dialogBtnSecondary
                  ]}
                >
                  <Text
                    style={[
                      styles.dialogBtnText,
                      act.variant === 'primary'
                        ? { color: '#0C0A09' }
                        : act.variant === 'destructive'
                          ? { color: '#F27D6F' }
                          : { color: '#D6CBC0' }
                    ]}
                  >
                    {act.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: '#0C0A09', justifyContent: 'flex-start' },
  sheetContainer: { flex: 1, width: '100%', position: 'relative' },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    minHeight: 46,
    position: 'relative',
  },
  headerBtn: { paddingVertical: 6, paddingHorizontal: 2, zIndex: 2 },
  headerBackBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 6, paddingRight: 6, marginLeft: -4, zIndex: 2 },
  cancelText: { ...font('sans', '400'), fontSize: 15, color: '#A89E96' },
  headerTitleOverlay: { position: 'absolute', left: 0, right: 0, bottom: 8, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...font('serif', '600'), fontSize: 17.5, color: '#FAF5EE' },
  headerDate: { ...font('sans', '400'), fontSize: 11, color: '#A89E96', marginTop: 1, letterSpacing: 0.2 },
  headerStatusSaving: { color: '#D4C8BA' },
  headerStatusSaved: { color: '#9CC5A6' },
  headerActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6, zIndex: 2 },
  headerIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBtnActive: { backgroundColor: 'rgba(212,163,115,0.2)' },
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(200,102,88,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: { paddingHorizontal: 13, paddingVertical: 6, borderRadius: Radius.full },
  saveBtnActive: { backgroundColor: Palette.warmApricot },
  saveBtnDisabled: { backgroundColor: 'rgba(212,163,115,0.18)' },
  saveBtnText: { ...font('sans', '600'), fontSize: 13, color: '#0C0A09' },
  saveBtnTextDisabled: { color: '#9A826B' },
  metaPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 2,
    paddingBottom: 6,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  metaPalettePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  metaRightGroup: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 6 },
  historyMainBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyMainBtnDisabled: { backgroundColor: 'rgba(255,255,255,0.025)', borderColor: 'rgba(255,255,255,0.05)' },
  metaPillActive: { borderColor: Palette.warmApricot },
  metaThemeDot: { width: 7, height: 7, borderRadius: 3.5 },
  metaPillText: { ...font('sans', '500'), fontSize: 12.5, color: '#D6CBC0', maxWidth: 120 },
  dropdownPanel: {
    marginHorizontal: 20,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(22, 18, 15, 0.80)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  pillsRow: { flexDirection: 'row', gap: 8 },
  modePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, paddingVertical: 6, borderRadius: Radius.full },
  modePillText: { ...font('sans', '500'), fontSize: 12, color: '#FAF5EE' },
  folderPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  folderPillActive: { backgroundColor: 'rgba(212,163,115,0.18)', borderColor: Palette.warmApricot },
  folderPillText: { ...font('sans', '400'), fontSize: 12, color: '#A89E96' },
  folderPillTextActive: { color: Palette.warmApricot, fontWeight: '600' },
  paletteRow: { flexDirection: 'row', gap: 10 },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  colorDotActive: { borderWidth: 2.5, borderColor: '#FAF5EE' },
  flex1: { flex: 1 },
  editorScroll: { flex: 1, paddingHorizontal: 22 },
  canvas: { marginTop: 6, paddingTop: 4, paddingBottom: 40, minHeight: 420 },
  titleInput: { ...font('serif', '600'), fontSize: 28, lineHeight: 35, color: '#FAF5EE', paddingBottom: 6, marginBottom: 8 },
  readPlaceholder: { color: '#6E655E' },
  blocksContainer: { gap: 4 },
  blockRowWrap: { flexDirection: 'row', alignItems: 'flex-start' },
  blockRowIndented: { paddingLeft: 2, paddingVertical: 1 },
  todoCheckboxTouch: { paddingTop: 3, paddingRight: 10 },
  todoUnwrapBtn: { paddingTop: 4, paddingLeft: 8, paddingRight: 2 },
  blockInput: { flex: 1, paddingTop: 0, paddingBottom: 2 },
  blockReadText: { flex: 1, color: '#FAF5EE' },
  readTapBottomArea: { minHeight: 160, width: '100%' },
  inlineImageWrap: {
    marginVertical: 12,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: '#15110E',
  },
  inlineImage: { width: '100%', aspectRatio: 4 / 3 },
  inlineImageRemoveBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(12,10,9,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  snippetsContainer: { marginTop: 14, gap: 6 },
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
  dumpBadgeMain: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: 6 },
  dumpBadgeText: { ...font('sans', '400'), fontSize: 12, color: Palette.warmApricot },
  dumpRemoveBtn: { padding: 2 },
  toolbarExpandedSection: { width: '100%' },
  toolbarControlsRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  expandedPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  expandedPillText: { ...font('sans', '500'), fontSize: 12.5, color: '#E5DCD1', flexShrink: 1 },
  toolbarDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.07)', marginTop: 10, marginBottom: 8 },
  toolbarDockWrap: { position: 'relative', alignSelf: 'center', alignItems: 'center', marginTop: 8, maxWidth: '94%', zIndex: 32 },
  toolbarDockWrapExpanded: { width: '94%' },
  dropdownBackdropCatcher: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 30 },
  floatingDropdownMenu: {
    position: 'absolute',
    borderRadius: 16,
    backgroundColor: 'rgba(22, 18, 15, 0.86)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    overflow: 'hidden',
    ...(Platform.OS === 'ios' ? { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16 } : {}),
    zIndex: 35,
  },
  floatingDropdownFont: { left: '3%', width: 215 },
  floatingDropdownList: { left: '25%', width: 175 },
  floatingDropdownSize: { right: '3%', width: 112 },
  floatingDropdownScroll: { maxHeight: 210 },
  dropdownMenuRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 13, paddingVertical: 10 },
  dropdownMenuRowDivider: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  subDropdownTextWrap: { flexDirection: 'row', alignItems: 'baseline', gap: 8, flex: 1, paddingRight: 8 },
  subDropdownTitle: { fontSize: 14, color: '#FAF5EE' },
  subDropdownSubtitle: { ...font('sans', '400'), fontSize: 11, color: '#968C83' },
  subDropdownListWrap: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  listDropdownIconSlot: { width: 16, alignItems: 'center', justifyContent: 'center' },
  subDropdownListTitle: { ...font('sans', '500'), fontSize: 13.5, color: '#FAF5EE' },
  subDropdownRemoveText: { ...font('sans', '500'), fontSize: 12.5, color: '#D96B6B' },
  selectionDumpPill: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(24, 19, 16, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(212,163,115,0.35)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    gap: 7,
    zIndex: 9,
  },
  selectionDumpPillText: { ...font('sans', '600'), fontSize: 12, color: '#FAF5EE' },
  toolbar: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1,
    borderRadius: 24,
    backgroundColor: 'rgba(22, 18, 15, 0.80)',
    borderColor: 'rgba(255,255,255,0.13)',
  },
  toolbarExpanded: {
    width: '100%',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 9,
    borderRadius: 22,
    backgroundColor: 'rgba(22, 18, 15, 0.80)',
    borderColor: 'rgba(255,255,255,0.15)',
  },
  toolbarBaseRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  toolbarLeft: { flexDirection: 'row', alignItems: 'center', flexShrink: 1, gap: 8 },
  toolbarBtn: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 7, paddingVertical: 6, borderRadius: 12 },
  toolbarBtnActive: { backgroundColor: 'rgba(212,163,115,0.16)' },
  wordCountText: { ...font('sans', '500'), fontSize: 12, color: '#968C83' },
  lightboxBackdrop: { flex: 1, backgroundColor: '#050404' },
  lightboxHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingBottom: 12, zIndex: 4 },
  lightboxIconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  lightboxImage: { flex: 1, width: '100%' },
  dialogOverlay: { flex: 1, backgroundColor: 'rgba(6,5,4,0.78)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialogCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#16120F',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  dialogTitle: { ...font('serif', '600'), fontSize: 19, color: '#FAF5EE', marginBottom: 8 },
  dialogMessage: { ...font('sans', '400'), fontSize: 13.5, lineHeight: 20, color: '#A89E96', marginBottom: 18 },
  dialogActionsRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  dialogBtn: { paddingHorizontal: 15, paddingVertical: 9, borderRadius: 12 },
  dialogBtnSecondary: { backgroundColor: 'rgba(255,255,255,0.06)' },
  dialogBtnDestructive: { backgroundColor: 'rgba(200,102,88,0.16)' },
  dialogBtnText: { ...font('sans', '600'), fontSize: 13 },
});
