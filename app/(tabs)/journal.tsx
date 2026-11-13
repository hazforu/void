import React, { useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  TextInput,
  Modal,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import Svg, { Path, Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Search,
  Plus,
  X,
  Eye,
  Flower2,
  RotateCcw,
  Camera,
  DoorOpen,
  CloudMoon,
  Trash2,
  Bold,
  Italic,
  Highlighter,
  Image as ImageIcon,
  Type,
  Check,
  Edit3,
  Sun,
  Moon
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { Spacing, font } from '@/constants/Theme';
import {
  FormatRange,
  FormatType,
  TextSpan,
  TypingOverride,
  applyTextEdit,
  buildSpans,
  getActiveFormats,
  legacySnippetsToRanges,
  toggleFormat,
  trimWithRanges,
} from '@/components/richText';
import { useFolders } from '@/constants/FoldersStore';
import {
  FolderCard,
  NewFolderTile,
  CreateFolderModal,
  renderNoteFolderIcon
} from '@/components/FolderCard';

type JournalSegment = 'daily' | 'dream' | 'notes';

interface JournalEntry {
  id: string;
  title: string;
  preview: string;
  time: string;
  dateTag: string;
  moodColor?: string;
  photos?: (number | string)[];
  fontFamily?: 'serif' | 'sans' | 'mono';
  dumpSnippets?: string[];
  highlightSnippets?: string[];
  boldSnippets?: string[];
  italicSnippets?: string[];
  formats?: FormatRange[];
}

interface DreamEntry {
  id: string;
  title: string;
  preview: string;
  dateTag: string;
  theme: 'lucid' | 'happy' | 'nightmare' | 'recurring' | 'memories' | 'surreal';
  moodColor?: string;
  photos?: (number | string)[];
  fontFamily?: 'serif' | 'sans' | 'mono';
  dumpSnippets?: string[];
  highlightSnippets?: string[];
  boldSnippets?: string[];
  italicSnippets?: string[];
  formats?: FormatRange[];
}

interface NoteItem {
  id: string;
  folder?: string;
  title: string;
  preview: string;
  dateTag: string;
  categoryColor: string;
  isWritingType?: boolean;
  photos?: (number | string)[];
  fontFamily?: 'serif' | 'sans' | 'mono';
  dumpSnippets?: string[];
  highlightSnippets?: string[];
  boldSnippets?: string[];
  italicSnippets?: string[];
  formats?: FormatRange[];
}

interface DumpItem {
  id: string;
  text: string;
  time: string;
  dayTag: string;
}

function spanTextStyle(span: TextSpan, family: 'serif' | 'sans' | 'mono', isPaperMode: boolean) {
  return [
    font(family, span.isBold ? '700' : '400', span.isItalic),
    span.isHighlight ? (isPaperMode ? styles.spanHighlightPaper : styles.spanHighlight) : null,
    span.isDump ? (isPaperMode ? styles.spanDumpHighlightPaper : styles.spanDumpHighlight) : null,
  ];
}

function FormattedTextView({
  text,
  formats = [],
  dumpSnippets = [],
  fontFamily = 'sans',
  isPaperMode = false,
  onOpenDump
}: {
  text: string;
  formats?: FormatRange[];
  dumpSnippets?: string[];
  fontFamily?: 'serif' | 'sans' | 'mono';
  isPaperMode?: boolean;
  onOpenDump?: () => void;
}) {
  const spans = buildSpans(text, formats, dumpSnippets);

  return (
    <View style={styles.richTextContainer}>
      <Text
        style={[
          font(fontFamily, '400'),
          fontFamily === 'serif' ? { fontSize: 16.5, lineHeight: 26 } : { fontSize: 15, lineHeight: 23 },
          { color: isPaperMode ? '#29343A' : '#FAF5EE' }
        ]}
      >
        {spans.map((span, idx) => (
          <Text key={idx} style={spanTextStyle(span, fontFamily, isPaperMode)}>
            {span.text}
            {span.isDump && onOpenDump && (
              <Text
                onPress={onOpenDump}
                style={styles.inlineDumpTriggerSymbol}
                suppressHighlighting={false}
              >
                {' '}
              </Text>
            )}
          </Text>
        ))}
      </Text>

      {dumpSnippets.length > 0 && onOpenDump && (
        <View style={styles.dumpPillListContainer}>
          <Text style={styles.dumpPillListHeader}>On Thought Dump</Text>
          {dumpSnippets.map((snippet, dIdx) => (
            <Pressable
              key={dIdx}
              style={styles.dumpMarkerFooterPill}
              onPress={onOpenDump}
              accessibilityLabel="Open in Thought Dump"
            >
              <ThoughtDumpIcon size={14} color={Palette.warmApricot} />
              <Text style={styles.dumpMarkerFooterText} numberOfLines={1}>
                {snippet}
              </Text>
              <Text style={styles.dumpMarkerFooterAction}>Open</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const EMOTION_THEMES = [
  { id: 'none', label: 'Default', color: Palette.obsidianBorder },
  { id: 'joyful', label: 'Joyful', color: Palette.moodJoyful },
  { id: 'calm', label: 'Calm', color: Palette.moodCalm },
  { id: 'loved', label: 'Loved', color: Palette.moodLoved },
  { id: 'grateful', label: 'Grateful', color: Palette.moodGrateful },
  { id: 'tired', label: 'Tired', color: Palette.moodTired },
  { id: 'anxious', label: 'Anxious', color: Palette.moodAnxious },
  { id: 'heavy', label: 'Heavy', color: Palette.moodHeavy },
  { id: 'angry', label: 'Angry', color: Palette.moodAngry },
] as const;

const DREAM_MODES = [
  { id: 'lucid', label: 'Lucid', color: Palette.moodGrateful, Icon: Eye },
  { id: 'happy', label: 'Peaceful', color: Palette.moodJoyful, Icon: Flower2 },
  { id: 'nightmare', label: 'Nightmare', color: Palette.moodAngry, Icon: CloudMoon },
  { id: 'recurring', label: 'Recurring', color: Palette.moodTired, Icon: RotateCcw },
  { id: 'memories', label: 'Memories', color: Palette.moodLoved, Icon: Camera },
  { id: 'surreal', label: 'Surreal', color: Palette.moodHeavy, Icon: DoorOpen },
] as const;

const SAMPLE_PHOTOS = [
  { id: 'p1', label: 'Botanical', source: require('@/assets/illustration/flower5.png') },
  { id: 'p2', label: 'Green Sprout', source: require('@/assets/illustration/hero_plant.png') },
  { id: 'p3', label: 'Daybreak', source: require('@/assets/illustration/dailyjournal.illustration.png') },
  { id: 'p4', label: 'Moonlit', source: require('@/assets/illustration/dream.illustration.png') },
];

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

const HERO = {
  daily: {
    source: require('@/assets/illustration/dailyjournal.illustration.png'),
    ratio: 1536 / 825,
    posY: '50%',
  },
  dream: {
    source: require('@/assets/illustration/dream.illustration.png'),
    ratio: 1536 / 600,
    posY: '67%',
  },
  notes: {
    source: require('@/assets/illustration/notes_illustration_cropped.png'),
    ratio: 1077 / 505,
    posY: '39%',
  },
} as const;

function HeroImage({ hero }: { hero: (typeof HERO)[keyof typeof HERO] }) {
  return (
    <View style={[styles.heroFrame, { aspectRatio: hero.ratio }]}>
      <Image
        source={hero.source}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition={{ left: '50%', top: hero.posY }}
        transition={150}
      />
    </View>
  );
}

function ambientDarkTint(hex: string, intensity = 0.12): string {
  const normalized = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return '#14100D';
  const themeChannels = [0, 2, 4].map((offset) => parseInt(normalized.slice(offset, offset + 2), 16));
  const base = [17, 14, 11];
  const blended = base.map((b, i) => Math.round(b * (1 - intensity) + themeChannels[i] * intensity));
  return `#${blended.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

function ambientCanvasTint(hex: string, intensity = 0.16): string {
  const normalized = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return '#1B1511';
  const themeChannels = [0, 2, 4].map((offset) => parseInt(normalized.slice(offset, offset + 2), 16));
  const base = [27, 21, 17];
  const blended = base.map((b, i) => Math.round(b * (1 - intensity) + themeChannels[i] * intensity));
  return `#${blended.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

function ambientControlTint(hex: string, intensity = 0.22): string {
  const normalized = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return '#241C16';
  const themeChannels = [0, 2, 4].map((offset) => parseInt(normalized.slice(offset, offset + 2), 16));
  const base = [36, 28, 22];
  const blended = base.map((b, i) => Math.round(b * (1 - intensity) + themeChannels[i] * intensity));
  return `#${blended.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

function tintHex(hex: string, whiteRatio: number): string {
  const normalized = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return '#F5F1EC';
  const channels = [0, 2, 4].map((offset) => parseInt(normalized.slice(offset, offset + 2), 16));
  const tinted = channels.map((channel) => Math.round(channel + (255 - channel) * whiteRatio));
  return `#${tinted.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

export default function JournalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeSegment, setActiveSegment] = useState<JournalSegment>('daily');
  const { folders, addFolder } = useFolders();
  const defaultFolders = ['Ideas', 'Poems', 'Stories']
    .map((name) => folders.find((f) => f.name === name))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

  const [dumpModalVisible, setDumpModalVisible] = useState(false);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [editorModalVisible, setEditorModalVisible] = useState(false);
  const [newFolderModalVisible, setNewFolderModalVisible] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [dumpInput, setDumpInput] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorType, setEditorType] = useState<'entry' | 'dream' | 'note'>('entry');
  const [editorTitle, setEditorTitle] = useState('');
  const [editorBody, setEditorBody] = useState('');
  const [editorThemeColor, setEditorThemeColor] = useState<string>('');
  const [editorFont, setEditorFont] = useState<'serif' | 'sans' | 'mono'>('sans');
  const [editorPhotos, setEditorPhotos] = useState<(number | string)[]>([]);
  const [editorDreamTheme, setEditorDreamTheme] = useState<DreamEntry['theme']>('lucid');
  const [editorFolder, setEditorFolder] = useState<string>('');
  const [editorIsWritingType, setEditorIsWritingType] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [photoPickerVisible, setPhotoPickerVisible] = useState(false);
  const [editorPreviewMode, setEditorPreviewMode] = useState(false);
  const [editorPaperMode, setEditorPaperMode] = useState(false);

  const [editorDumpSnippets, setEditorDumpSnippets] = useState<string[]>([]);
  const [editorFormats, setEditorFormats] = useState<FormatRange[]>([]);

  const [selection, setSelection] = useState<{ start: number; end: number }>({ start: 0, end: 0 });
  const [forcedSelection, setForcedSelection] = useState<{ start: number; end: number } | undefined>(undefined);
  const [typingOverride, setTypingOverrideState] = useState<TypingOverride>(null);
  const typingOverrideRef = useRef<TypingOverride>(null);
  const typingAnchorRef = useRef<number | null>(null);
  const selectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const bodyInputRef = useRef<React.ElementRef<typeof TextInput>>(null);

  const setTypingOverride = (value: TypingOverride) => {
    typingOverrideRef.current = value;
    setTypingOverrideState(value);
  };

  const resetEditorSelection = () => {
    selectionRef.current = { start: 0, end: 0 };
    typingAnchorRef.current = null;
    setSelection({ start: 0, end: 0 });
    setForcedSelection(undefined);
    setTypingOverride(null);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const handleFloatingAdd = () => {
    setEditingId(null);
    setEditorTitle('');
    setEditorBody('');
    setEditorPhotos([]);
    setEditorPreviewMode(false);
    setEditorDumpSnippets([]);
    setEditorFormats([]);
    resetEditorSelection();

    if (activeSegment === 'daily') {
      setEditorType('entry');
      setEditorThemeColor(Palette.moodJoyful);
      setEditorFont('sans');
    } else if (activeSegment === 'dream') {
      setEditorType('dream');
      setEditorDreamTheme('lucid');
      setEditorThemeColor(Palette.moodGrateful);
      setEditorFont('serif');
    } else {
      setEditorType('note');
      setEditorFolder('IDEAS');
      setEditorThemeColor(Palette.moodCalm);
      setEditorFont('sans');
    }
    setEditorModalVisible(true);
  };

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([
    {
      id: '1',
      title: 'The quiet of early morning',
      preview: 'Woke up before the alarm today. The house was completely silent, just the sound of wind against the glass. Made coffee and sat by the window...',
      time: '11:42 PM',
      dateTag: 'YESTERDAY, NOV 8',
      moodColor: Palette.moodJoyful
    },
    {
      id: '2',
      title: 'Walking through the autumn park',
      preview: 'Crisp air, amber leaves covering the path. Reminded myself that things change, and letting go doesn\'t always have to feel like a loss.',
      time: '9:15 PM',
      dateTag: 'YESTERDAY, NOV 8',
      moodColor: Palette.moodCalm
    },
    {
      id: '3',
      title: 'Finding room to breathe',
      preview: 'Too many tabs open in my mind this afternoon. Stepped away from screens for thirty minutes and just focused on breathing.',
      time: '4:30 PM',
      dateTag: 'YESTERDAY, NOV 8',
      moodColor: Palette.moodGrateful,
      dumpSnippets: ['Too many tabs open in my mind this afternoon.']
    }
  ]);

  const [dreamEntries, setDreamEntries] = useState<DreamEntry[]>([
    {
      id: 'd1',
      title: 'The Endless Library',
      preview: 'Towering shelves of dark polished wood reaching into mist. Every book I opened had blank pages that slowly filled with calligraphy.',
      dateTag: 'SEP 15 · 2:20 AM',
      theme: 'surreal',
      moodColor: Palette.moodHeavy,
      dumpSnippets: ['Every book I opened had blank pages that slowly filled with calligraphy.']
    },
    {
      id: 'd2',
      title: 'Floating above the old coastline',
      preview: 'Warm breeze beneath my arms. I looked down and saw turquoise water and houses with clay roofs from childhood summers.',
      dateTag: 'SEP 10 · 6:45 AM',
      theme: 'happy',
      moodColor: Palette.moodJoyful
    },
    {
      id: 'd3',
      title: 'Running through a city of doors',
      preview: 'Every doorway led to another corridor filled with clocks ticking at slightly different rhythms. Kept searching for the exit.',
      dateTag: 'SEP 4 · 4:10 AM',
      theme: 'nightmare',
      moodColor: Palette.moodAngry
    }
  ]);

  const [notes, setNotes] = useState<NoteItem[]>([
    {
      id: 'n1',
      folder: 'IDEAS',
      title: 'Minimalist desk setup with natural light',
      preview: 'A solid walnut surface, single mechanical keyboard, warm brass lamp, and a small ceramic pot with jade plant.',
      dateTag: 'NOV 8',
      categoryColor: Palette.moodJoyful
    },
    {
      id: 'n2',
      folder: 'POEMS',
      title: 'Autumn dusk through rain',
      preview: 'The street lamps flicker on one by one,\ncasting amber rings across wet slate.\nWe walk slower now that winter is near.',
      dateTag: 'NOV 6',
      categoryColor: Palette.moodLoved,
      isWritingType: true
    },
    {
      id: 'n3',
      folder: '',
      title: 'Evening wind against the terrace',
      preview: 'Sitting outside with warm tea while the city settles down into night.',
      dateTag: 'NOV 5',
      categoryColor: Palette.moodCalm
    },
    {
      id: 'n4',
      folder: 'PLANS',
      title: 'Weekend garden overhaul',
      preview: 'Pruning overgrown sage bushes, replenishing potting soil in the terracotta containers, and setting up winter frost covers.',
      dateTag: 'NOV 4',
      categoryColor: Palette.moodCalm
    },
    {
      id: 'n5',
      folder: 'FAVOURITE LINES',
      title: 'On solitude and patience',
      preview: '"Do not hurry: how could you ever be anywhere else than here?"',
      dateTag: 'OCT 29',
      categoryColor: Palette.moodTired,
      isWritingType: true,
      dumpSnippets: ['"Do not hurry: how could you ever be anywhere else than here?"']
    }
  ]);

  const [dumpItems, setDumpItems] = useState<DumpItem[]>([
    {
      id: 'dump1',
      text: 'Too many tabs open in my mind this afternoon. Stepped away from screens for thirty minutes.',
      time: '4:30 PM',
      dayTag: 'YESTERDAY'
    },
    {
      id: 'dump2',
      text: 'Every book I opened had blank pages that slowly filled with calligraphy as I read them.',
      time: '2:20 AM',
      dayTag: 'SEP 15'
    },
    {
      id: 'dump3',
      text: '"Do not hurry: how could you ever be anywhere else than here?"',
      time: '11:45 PM',
      dayTag: 'OCT 29'
    }
  ]);

  const hasSelection = selection.start !== selection.end;
  const selStart = Math.min(selection.start, selection.end);
  const selEnd = Math.max(selection.start, selection.end);
  const selectedSnippet = editorBody.substring(selStart, selEnd);
  const editorAccent = editorThemeColor || Palette.moodCalm;
  const editorSurfaceColor = editorPaperMode
    ? tintHex(editorAccent, 0.79)
    : ambientDarkTint(editorAccent, 0.12);
  const editorCanvasColor = editorPaperMode
    ? tintHex(editorAccent, 0.62)
    : ambientCanvasTint(editorAccent, 0.16);
  const editorBorderColor = editorPaperMode
    ? tintHex(editorAccent, 0.58)
    : (editorAccent ? editorAccent + '3A' : 'rgba(255, 255, 255, 0.08)');
  const editorControlColor = editorPaperMode
    ? tintHex(editorAccent, 0.84)
    : ambientControlTint(editorAccent, 0.22);

  const editorTextColor = editorPaperMode ? '#29343A' : '#FAF5EE';
  const editorPlaceholderColor = editorPaperMode ? '#65747A' : '#7A726A';
  const editorCancelTextColor = editorPaperMode ? '#526B60' : '#A89E96';
  const editorModalTitleColor = editorPaperMode ? '#263D35' : '#FAF5EE';
  const editorSaveBg = editorPaperMode ? '#294D3E' : '#FAF5EE';
  const editorSaveTextColor = editorPaperMode ? '#F5FAF6' : '#0C0A09';
  const editorDockBorder = editorPaperMode ? '#C9DDD1' : Palette.obsidianBorder;

  const handleSendSelectionToDump = () => {
    const textToDump = (hasSelection ? selectedSnippet : editorBody).trim();
    if (!textToDump) {
      showToast('Select text first to send to Dump');
      return;
    }
    const newItem: DumpItem = {
      id: `dump_${Date.now()}`,
      text: textToDump,
      time: 'Just now',
      dayTag: 'TODAY'
    };
    setDumpItems((prev) => [newItem, ...prev]);

    if (!editorDumpSnippets.includes(textToDump)) {
      setEditorDumpSnippets((prev) => [...prev, textToDump]);
    }
    showToast('Sent to Thought Dump');
  };

  const editorSpans = useMemo(
    () => buildSpans(editorBody, editorFormats, editorDumpSnippets),
    [editorBody, editorFormats, editorDumpSnippets]
  );

  const activeFormats = getActiveFormats(editorFormats, selStart, selEnd, typingOverride);

  const handleBodyChange = (nextText: string) => {
    const result = applyTextEdit(editorFormats, editorBody, nextText, typingOverrideRef.current);
    setEditorFormats(result.ranges);
    setEditorBody(nextText);
    typingAnchorRef.current = result.cursor;
  };

  const handleBodySelectionChange = (e: { nativeEvent: { selection: { start: number; end: number } } }) => {
    const next = e.nativeEvent.selection;
    selectionRef.current = next;
    setSelection(next);

    if (typingOverrideRef.current) {
      requestAnimationFrame(() => {
        const cur = selectionRef.current;
        if (typingOverrideRef.current && (cur.start !== cur.end || cur.start !== typingAnchorRef.current)) {
          setTypingOverride(null);
        }
      });
    }
  };

  const toggleEditorFormat = (type: FormatType) => {
    const s = Math.min(selectionRef.current.start, selectionRef.current.end);
    const e = Math.max(selectionRef.current.start, selectionRef.current.end);

    if (e > s) {
      setEditorFormats((prev) => toggleFormat(prev, type, s, e));
      setForcedSelection({ start: s, end: e });
      setTimeout(() => setForcedSelection(undefined), 150);
    } else {
      const current = getActiveFormats(editorFormats, s, s, typingOverrideRef.current)[type];
      setTypingOverride({ ...(typingOverrideRef.current || {}), [type]: !current });
      typingAnchorRef.current = s;
    }
    if (!editorPreviewMode) bodyInputRef.current?.focus();
  };

  const handleHighlightSelection = () => toggleEditorFormat('highlight');
  const handleBoldSelection = () => toggleEditorFormat('bold');
  const handleItalicSelection = () => toggleEditorFormat('italic');

  const handleTogglePreview = () => {
    resetEditorSelection();
    setEditorPreviewMode((prev) => !prev);
  };

  const handleAddDump = () => {
    if (!dumpInput.trim()) return;
    const newItem: DumpItem = {
      id: Date.now().toString(),
      text: dumpInput.trim(),
      time: 'Just now',
      dayTag: 'TODAY'
    };
    setDumpItems([newItem, ...dumpItems]);
    setDumpInput('');
  };

  const handleDeleteDump = (id: string) => {
    setDumpItems(dumpItems.filter((item) => item.id !== id));
  };

  const handleDeleteCurrent = () => {
    if (!editingId) return;
    if (editorType === 'entry') {
      setJournalEntries((prev) => prev.filter((e) => e.id !== editingId));
    } else if (editorType === 'dream') {
      setDreamEntries((prev) => prev.filter((d) => d.id !== editingId));
    } else {
      setNotes((prev) => prev.filter((n) => n.id !== editingId));
    }
    setEditorModalVisible(false);
    showToast('Entry deleted');
  };

  const handleSaveEditor = () => {
    if (!editorTitle.trim() && !editorBody.trim()) {
      setEditorModalVisible(false);
      return;
    }
    const finalTitle = editorTitle.trim() || 'Untitled';
    const { text: finalBody, ranges: finalFormats } = trimWithRanges(editorBody, editorFormats);

    if (editorType === 'entry') {
      if (editingId) {
        setJournalEntries((prev) =>
          prev.map((e) =>
            e.id === editingId
              ? {
                ...e,
                title: finalTitle,
                preview: finalBody,
                moodColor: editorThemeColor || e.moodColor,
                fontFamily: editorFont,
                photos: editorPhotos,
                dumpSnippets: editorDumpSnippets,
                formats: finalFormats,
              }
              : e
          )
        );
        showToast('Entry updated');
      } else {
        const newEntry: JournalEntry = {
          id: `entry_${Date.now()}`,
          title: finalTitle,
          preview: finalBody,
          time: 'Just now',
          dateTag: 'TODAY, NOV 9',
          moodColor: editorThemeColor || Palette.moodJoyful,
          fontFamily: editorFont,
          photos: editorPhotos,
          dumpSnippets: editorDumpSnippets,
          formats: finalFormats,
        };
        setJournalEntries((prev) => [newEntry, ...prev]);
        showToast('Entry saved');
      }
    } else if (editorType === 'dream') {
      if (editingId) {
        setDreamEntries((prev) =>
          prev.map((d) =>
            d.id === editingId
              ? {
                ...d,
                title: finalTitle,
                preview: finalBody,
                theme: editorDreamTheme,
                moodColor: editorThemeColor || d.moodColor,
                fontFamily: editorFont,
                photos: editorPhotos,
                dumpSnippets: editorDumpSnippets,
                formats: finalFormats,
              }
              : d
          )
        );
        showToast('Dream updated');
      } else {
        const newDream: DreamEntry = {
          id: `dream_${Date.now()}`,
          title: finalTitle,
          preview: finalBody,
          dateTag: 'TODAY · 7:00 AM',
          theme: editorDreamTheme,
          moodColor: editorThemeColor || Palette.moodGrateful,
          fontFamily: editorFont,
          photos: editorPhotos,
          dumpSnippets: editorDumpSnippets,
          formats: finalFormats,
        };
        setDreamEntries((prev) => [newDream, ...prev]);
        showToast('Dream saved');
      }
    } else {
      const isWriting =
        editorFolder === 'POEMS' ||
        editorFolder === 'STORIES' ||
        editorFolder === 'FAVOURITE LINES';
      if (editingId) {
        setNotes((prev) =>
          prev.map((n) =>
            n.id === editingId
              ? {
                ...n,
                title: finalTitle,
                preview: finalBody,
                folder: editorFolder,
                isWritingType: isWriting,
                categoryColor: editorThemeColor || n.categoryColor,
                fontFamily: editorFont,
                photos: editorPhotos,
                dumpSnippets: editorDumpSnippets,
                formats: finalFormats,
              }
              : n
          )
        );
        showToast('Note updated');
      } else {
        const newNote: NoteItem = {
          id: `note_${Date.now()}`,
          folder: editorFolder || 'IDEAS',
          title: finalTitle,
          preview: finalBody,
          dateTag: 'TODAY',
          categoryColor: editorThemeColor || Palette.moodCalm,
          isWritingType: isWriting,
          fontFamily: editorFont,
          photos: editorPhotos,
          dumpSnippets: editorDumpSnippets,
          formats: finalFormats,
        };
        setNotes((prev) => [newNote, ...prev]);
        showToast('Note saved');
      }
    }

    setEditorModalVisible(false);
  };

  const renderThemeIcon = (theme: DreamEntry['theme']) => {
    switch (theme) {
      case 'lucid':
        return <Eye size={16} color={Palette.moodGrateful} strokeWidth={1.8} />;
      case 'happy':
        return <Flower2 size={16} color={Palette.moodJoyful} strokeWidth={1.8} />;
      case 'nightmare':
        return <CloudMoon size={16} color={Palette.moodAngry} strokeWidth={1.8} />;
      case 'recurring':
        return <RotateCcw size={16} color={Palette.moodTired} strokeWidth={1.8} />;
      case 'memories':
        return <Camera size={16} color={Palette.moodLoved} strokeWidth={1.8} />;
      case 'surreal':
        return <DoorOpen size={16} color={Palette.moodHeavy} strokeWidth={1.8} />;
      default:
        return null;
    }
  };

  const filteredEntries = journalEntries.filter(
    (e) => e.title.toLowerCase().includes(searchQuery.toLowerCase()) || e.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredDreams = dreamEntries.filter(
    (d) => d.title.toLowerCase().includes(searchQuery.toLowerCase()) || d.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredNotes = notes.filter(
    (n) => n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredDumps = dumpItems.filter(
    (dm) => dm.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={[styles.mainScreenWrapper, { backgroundColor: Palette.obsidianBg }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.contentContainer, { paddingTop: insets.top + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Journal</Text>
          <View style={styles.headerActions}>
            <Pressable
              style={styles.headerActionButton}
              onPress={() => setSearchModalVisible(true)}
              accessibilityLabel="Search journal"
            >
              <Search size={20} color="#A89E96" strokeWidth={1.6} />
            </Pressable>

            <Pressable
              style={styles.headerActionButton}
              onPress={() => setDumpModalVisible(true)}
              accessibilityLabel="Open Thought Dump"
            >
              <ThoughtDumpIcon size={20} color="#A89E96" />
            </Pressable>
          </View>
        </View>

        <View style={styles.segmentTabBar}>
          <Pressable
            style={styles.segmentTabItem}
            onPress={() => setActiveSegment('daily')}
          >
            <Text
              style={[
                styles.segmentTabText,
                activeSegment === 'daily' ? styles.segmentTabTextActive : styles.segmentTabTextInactive
              ]}
            >
              Daily Journal
            </Text>
            {activeSegment === 'daily' && <View style={styles.activeUnderline} />}
          </Pressable>

          <Pressable
            style={styles.segmentTabItem}
            onPress={() => setActiveSegment('dream')}
          >
            <Text
              style={[
                styles.segmentTabText,
                activeSegment === 'dream' ? styles.segmentTabTextActive : styles.segmentTabTextInactive
              ]}
            >
              Dream Journal
            </Text>
            {activeSegment === 'dream' && <View style={styles.activeUnderline} />}
          </Pressable>

          <Pressable
            style={styles.segmentTabItem}
            onPress={() => setActiveSegment('notes')}
          >
            <Text
              style={[
                styles.segmentTabText,
                activeSegment === 'notes' ? styles.segmentTabTextActive : styles.segmentTabTextInactive
              ]}
            >
              Notes
            </Text>
            {activeSegment === 'notes' && <View style={styles.activeUnderline} />}
          </Pressable>
        </View>

        {activeSegment === 'daily' && (
          <View>
            <HeroImage hero={HERO.daily} />

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeadingSerif}>Recent Entries</Text>
              <Pressable onPress={() => { }} accessibilityLabel="See all entries">
                <Text style={styles.seeAllText}>See all</Text>
              </Pressable>
            </View>

            <Text style={styles.dayLabelMono}>YESTERDAY, NOV 8</Text>

            <View style={styles.cardsStack}>
              {journalEntries.map((entry) => (
                <Pressable
                  key={entry.id}
                  style={[
                    styles.journalCardSurface,
                    entry.moodColor ? { borderLeftWidth: 3.5, borderLeftColor: entry.moodColor } : null
                  ]}
                  onPress={() => {
                    setEditingId(entry.id);
                    setEditorType('entry');
                    setEditorTitle(entry.title);
                    setEditorBody(entry.preview);
                    setEditorThemeColor(entry.moodColor || Palette.moodJoyful);
                    setEditorFont(entry.fontFamily || 'sans');
                    setEditorPhotos(entry.photos || []);
                    setEditorDumpSnippets(entry.dumpSnippets || []);
                    setEditorFormats(
                      entry.formats ??
                      legacySnippetsToRanges(entry.preview, entry.highlightSnippets, entry.boldSnippets, entry.italicSnippets)
                    );
                    resetEditorSelection();
                    setEditorPreviewMode(false);
                    setEditorModalVisible(true);
                  }}
                >
                  <View style={styles.cardContentRow}>
                    <View style={styles.cardTextCol}>
                      <Text style={styles.cardTitleSerif} numberOfLines={1}>{entry.title}</Text>
                      <View style={styles.cardPreviewRow}>
                        <Text
                          style={[styles.cardBodyPreview, { flex: 1 }]}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {entry.preview}
                        </Text>
                        {Boolean(entry.dumpSnippets && entry.dumpSnippets.length > 0) && (
                          <Pressable
                            style={styles.cardDumpMarkerBadge}
                            onPress={(e) => {
                              e.stopPropagation?.();
                              setDumpModalVisible(true);
                            }}
                            hitSlop={8}
                            accessibilityLabel="View in Thought Dump"
                          >
                            <ThoughtDumpIcon size={13} color={Palette.warmApricot} />
                          </Pressable>
                        )}
                      </View>
                      <Text style={styles.cardTimestampMono}>{entry.time}</Text>
                    </View>
                    {Boolean(entry.photos?.length) && (
                      <Image
                        source={entry.photos![0]}
                        style={styles.cardPhotoThumbnail}
                        contentFit="cover"
                        transition={150}
                      />
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {activeSegment === 'dream' && (
          <View>
            <HeroImage hero={HERO.dream} />

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeadingSerif}>Recent Dreams</Text>
              <Pressable onPress={() => { }} accessibilityLabel="See all dreams">
                <Text style={styles.seeAllText}>See all</Text>
              </Pressable>
            </View>

            <Text style={styles.dayLabelMono}>SEPTEMBER</Text>

            <View style={styles.cardsStack}>
              {dreamEntries.map((dream) => (
                <Pressable
                  key={dream.id}
                  style={[
                    styles.journalCardSurface,
                    dream.moodColor ? { borderLeftWidth: 3.5, borderLeftColor: dream.moodColor } : null
                  ]}
                  onPress={() => {
                    setEditingId(dream.id);
                    setEditorType('dream');
                    setEditorTitle(dream.title);
                    setEditorBody(dream.preview);
                    setEditorDreamTheme(dream.theme);
                    setEditorThemeColor(dream.moodColor || Palette.moodGrateful);
                    setEditorFont(dream.fontFamily || 'serif');
                    setEditorPhotos(dream.photos || []);
                    setEditorDumpSnippets(dream.dumpSnippets || []);
                    setEditorFormats(
                      dream.formats ??
                      legacySnippetsToRanges(dream.preview, dream.highlightSnippets, dream.boldSnippets, dream.italicSnippets)
                    );
                    resetEditorSelection();
                    setEditorPreviewMode(false);
                    setEditorModalVisible(true);
                  }}
                >
                  <View style={styles.cardContentRow}>
                    <View style={styles.cardTextCol}>
                      <View style={styles.dreamCardTitleRow}>
                        <Text style={[styles.cardTitleSerif, { flex: 1 }]} numberOfLines={1}>{dream.title}</Text>
                        <View style={styles.dreamThemeIconSlot}>
                          {renderThemeIcon(dream.theme)}
                        </View>
                      </View>
                      <View style={styles.cardPreviewRow}>
                        <Text
                          style={[styles.cardBodyPreview, { flex: 1 }]}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {dream.preview}
                        </Text>
                        {Boolean(dream.dumpSnippets && dream.dumpSnippets.length > 0) && (
                          <Pressable
                            style={styles.cardDumpMarkerBadge}
                            onPress={(e) => {
                              e.stopPropagation?.();
                              setDumpModalVisible(true);
                            }}
                            hitSlop={8}
                            accessibilityLabel="View in Thought Dump"
                          >
                            <ThoughtDumpIcon size={13} color={Palette.warmApricot} />
                          </Pressable>
                        )}
                      </View>
                      <Text style={styles.cardTimestampMono}>{dream.dateTag}</Text>
                    </View>
                    {Boolean(dream.photos?.length) && (
                      <Image
                        source={dream.photos![0]}
                        style={styles.cardPhotoThumbnail}
                        contentFit="cover"
                        transition={150}
                      />
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {activeSegment === 'notes' && (
          <View>
            <HeroImage hero={HERO.notes} />

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeadingSerif}>Folders</Text>
              <Pressable
                onPress={() => router.push('/notes/folders')}
                accessibilityLabel="See all folders"
              >
                <Text style={styles.seeAllText}>See all</Text>
              </Pressable>
            </View>

            <View style={styles.folderGrid}>
              {defaultFolders.map((folder) => (
                <FolderCard
                  key={folder.id}
                  folder={folder}
                  onPress={() => { }}
                />
              ))}
              <NewFolderTile onPress={() => setNewFolderModalVisible(true)} />
            </View>

            <View style={styles.sectionHeaderRowSimple}>
              <Text style={styles.sectionHeadingSerif}>Recent Notes</Text>
            </View>

            <View style={styles.cardsStack}>
              {notes.map((note) => (
                <Pressable
                  key={note.id}
                  style={[
                    styles.journalCardSurface,
                    { borderLeftWidth: 3.5, borderLeftColor: note.categoryColor }
                  ]}
                  onPress={() => {
                    setEditingId(note.id);
                    setEditorType('note');
                    setEditorTitle(note.title);
                    setEditorBody(note.preview);
                    setEditorFolder(note.folder || 'IDEAS');
                    setEditorIsWritingType(Boolean(note.isWritingType));
                    setEditorThemeColor(note.categoryColor || Palette.moodCalm);
                    setEditorFont(note.fontFamily || (note.isWritingType ? 'serif' : 'sans'));
                    setEditorPhotos(note.photos || []);
                    setEditorDumpSnippets(note.dumpSnippets || []);
                    setEditorFormats(
                      note.formats ??
                      legacySnippetsToRanges(note.preview, note.highlightSnippets, note.boldSnippets, note.italicSnippets)
                    );
                    resetEditorSelection();
                    setEditorPreviewMode(false);
                    setEditorModalVisible(true);
                  }}
                >
                  <View style={styles.cardContentRow}>
                    <View style={styles.cardTextCol}>
                      <View style={styles.noteCardTitleRow}>
                        <Text style={[styles.cardTitleSerif, { flex: 1 }]} numberOfLines={1}>
                          {note.title}
                        </Text>
                        {Boolean(note.folder) && (
                          <View style={styles.noteFolderIconSlot}>
                            {renderNoteFolderIcon(note.folder)}
                          </View>
                        )}
                      </View>
                      <View style={styles.cardPreviewRow}>
                        <Text
                          style={[
                            note.isWritingType ? styles.cardBodyPreviewSerif : styles.cardBodyPreview,
                            { flex: 1 }
                          ]}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {note.preview}
                        </Text>
                        {Boolean(note.dumpSnippets && note.dumpSnippets.length > 0) && (
                          <Pressable
                            style={styles.cardDumpMarkerBadge}
                            onPress={(e) => {
                              e.stopPropagation?.();
                              setDumpModalVisible(true);
                            }}
                            hitSlop={8}
                            accessibilityLabel="View in Thought Dump"
                          >
                            <ThoughtDumpIcon size={13} color={Palette.warmApricot} />
                          </Pressable>
                        )}
                      </View>
                      <Text style={styles.cardTimestampMono}>
                        {note.folder ? `${note.folder} · ${note.dateTag}` : note.dateTag}
                      </Text>
                    </View>
                    {Boolean(note.photos?.length) && (
                      <Image
                        source={note.photos![0]}
                        style={styles.cardPhotoThumbnail}
                        contentFit="cover"
                        transition={150}
                      />
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <Pressable
        style={styles.floatingQuickAddButton}
        onPress={handleFloatingAdd}
        accessibilityLabel="Write new item"
      >
        <Plus size={24} color="#0C0A09" strokeWidth={2.4} />
      </Pressable>

      <Modal
        visible={dumpModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setDumpModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.fullModalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.thoughtDumpSheet}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.thoughtDumpTitle}>Thought Dump</Text>
                <Text style={styles.thoughtDumpSubtitle}>
                  Things that need to get off your chest.
                </Text>
              </View>
              <Pressable
                onPress={() => setDumpModalVisible(false)}
                style={styles.sheetCloseButton}
                accessibilityLabel="Close Thought Dump"
              >
                <X size={18} color="#FAF5EE" />
              </Pressable>
            </View>

            <View style={styles.dumpInputContainer}>
              <TextInput
                style={styles.dumpTextInput}
                placeholder="Type whatever is weighing on you... no formatting, no judgment."
                placeholderTextColor="#736B63"
                multiline
                autoFocus
                value={dumpInput}
                onChangeText={setDumpInput}
                textAlignVertical="top"
              />
              <View style={styles.dumpInputFooter}>
                <Pressable
                  style={[
                    styles.dumpSavePill,
                    dumpInput.trim() ? styles.dumpSavePillActive : null
                  ]}
                  onPress={handleAddDump}
                >
                  <Text style={styles.dumpSavePillText}>Let it go</Text>
                </Pressable>
              </View>
            </View>

            <Text style={styles.streamHeading}>Previous Unfiltered Streams</Text>

            <ScrollView style={styles.dumpStreamScroll} showsVerticalScrollIndicator={false}>
              {dumpItems.map((item) => (
                <View key={item.id} style={styles.dumpCardItem}>
                  <Text style={styles.dumpCardText}>{item.text}</Text>
                  <View style={styles.dumpCardMetaRow}>
                    <Text style={styles.dumpCardMeta}>{item.dayTag} · {item.time}</Text>
                    <Pressable onPress={() => handleDeleteDump(item.id)}>
                      <Trash2 size={14} color="#736B63" />
                    </Pressable>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={editorModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditorModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.fullModalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View
            style={[
              styles.editorSheetContainer,
              { paddingTop: insets.top + 12 },
              editorPaperMode ? styles.editorSheetPaper : null,
              { backgroundColor: editorSurfaceColor, borderColor: editorBorderColor, borderTopColor: editorBorderColor }
            ]}
          >
            <View style={styles.editorHeaderRow}>
              <Pressable onPress={() => setEditorModalVisible(false)} style={styles.editorCancelButton}>
                <Text style={[styles.editorCancelText, { color: editorCancelTextColor }]}>Cancel</Text>
              </Pressable>

              <Text style={[styles.editorModalTitle, { color: editorModalTitleColor }]}>
                {editorType === 'entry' ? 'Daily Journal' : editorType === 'dream' ? 'Dream Journal' : 'Note'}
              </Text>

              <View style={styles.editorHeaderRightActions}>
                <Pressable
                  onPress={() => setEditorPaperMode((prev) => !prev)}
                  style={[
                    styles.editorThemeToggleBtn,
                    {
                      backgroundColor: editorPaperMode ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.08)',
                      borderColor: editorBorderColor
                    }
                  ]}
                  accessibilityLabel="Toggle paper mode"
                >
                  {editorPaperMode ? (
                    <Moon size={16} color="#526B60" strokeWidth={1.8} />
                  ) : (
                    <Sun size={16} color={Palette.obsidianTextMuted} strokeWidth={1.8} />
                  )}
                </Pressable>

                {Boolean(editingId) && (
                  <Pressable onPress={handleDeleteCurrent} style={styles.editorDeleteButton} accessibilityLabel="Delete entry">
                    <Trash2 size={17} color="#C86658" strokeWidth={1.7} />
                  </Pressable>
                )}
                <Pressable
                  onPress={handleSaveEditor}
                  style={[styles.editorSaveButton, { backgroundColor: editorSaveBg }]}
                >
                  <Text style={[styles.editorSaveText, { color: editorSaveTextColor }]}>Save</Text>
                </Pressable>
              </View>
            </View>

            <ScrollView
              style={styles.editorScrollBody}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {editorType === 'dream' && (
                <View style={styles.configStripContainer}>
                  <Text style={styles.configStripLabel}>Dream Mode</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsScrollRow}>
                    {DREAM_MODES.map((dm) => {
                      const isSel = editorDreamTheme === dm.id;
                      const ModeIcon = dm.Icon;
                      return (
                        <Pressable
                          key={dm.id}
                          style={[
                            styles.modeSelectPill,
                            {
                              borderColor: isSel ? dm.color : dm.color + '55',
                              backgroundColor: isSel ? dm.color + '33' : dm.color + '12',
                              borderWidth: isSel ? 1.8 : 1.2,
                            }
                          ]}
                          onPress={() => {
                            setEditorDreamTheme(dm.id);
                            setEditorThemeColor(dm.color);
                          }}
                        >
                          <ModeIcon size={14} color={dm.color} strokeWidth={isSel ? 2.2 : 1.6} />
                          <Text
                            style={[
                              styles.modeSelectPillText,
                              { color: isSel ? '#29343A' : '#65747A' },
                              isSel ? { fontWeight: '600' } : null
                            ]}
                          >
                            {dm.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              )}

              {editorType === 'note' && (
                <View style={styles.configStripContainer}>
                  <Text style={styles.configStripLabel}>Folder</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsScrollRow}>
                    <Pressable
                      style={[
                        styles.folderSelectPill,
                        !editorFolder ? styles.folderSelectPillActive : null
                      ]}
                      onPress={() => {
                        setEditorFolder('');
                        setEditorIsWritingType(false);
                      }}
                    >
                      <Text style={[styles.folderSelectPillText, !editorFolder ? styles.folderSelectPillTextActive : null]}>
                        No Folder
                      </Text>
                    </Pressable>
                    {folders.map((f) => {
                      const isSel = editorFolder.toUpperCase() === f.name.toUpperCase();
                      return (
                        <Pressable
                          key={f.id}
                          style={[
                            styles.folderSelectPill,
                            isSel ? styles.folderSelectPillActive : null
                          ]}
                          onPress={() => {
                            setEditorFolder(f.name.toUpperCase());
                            if (f.isWritingType) {
                              setEditorIsWritingType(true);
                              setEditorFont('serif');
                            }
                          }}
                        >
                          <Text style={[styles.folderSelectPillText, isSel ? styles.folderSelectPillTextActive : null]}>
                            {f.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              )}

              {editorType !== 'dream' && (
                <View style={styles.configStripContainer}>
                  <Text style={styles.configStripLabel}>Theme</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.themePaletteRow}>
                    {EMOTION_THEMES.map((th) => {
                      const isSel = th.id === 'none'
                        ? (!editorThemeColor || editorThemeColor === Palette.obsidianBorder)
                        : editorThemeColor === th.color;
                      return (
                        <Pressable
                          key={th.id}
                          style={[
                            styles.themeColorDot,
                            { backgroundColor: th.color },
                            isSel ? styles.themeColorDotActive : null
                          ]}
                          onPress={() => setEditorThemeColor(th.id === 'none' ? '' : th.color)}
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
                  styles.editorCanvasSurface,
                  editorPaperMode ? styles.editorCanvasPaper : null,
                  { backgroundColor: editorCanvasColor, borderColor: editorBorderColor }
                ]}
              >
                <TextInput
                  style={[styles.editorTitleInput, { color: editorTextColor, borderBottomColor: editorBorderColor }]}
                  placeholder="Title (optional)"
                  placeholderTextColor={editorPlaceholderColor}
                  value={editorTitle}
                  onChangeText={setEditorTitle}
                />

                {editorPhotos.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photosAttachmentRow}>
                    {editorPhotos.map((photo, idx) => (
                      <View key={idx} style={styles.photoThumbWrapper}>
                        <Image source={photo} style={styles.photoThumbImage} contentFit="cover" transition={150} />
                        <Pressable
                          style={styles.photoRemoveBtn}
                          onPress={() => setEditorPhotos(editorPhotos.filter((_, i) => i !== idx))}
                          accessibilityLabel="Remove photo"
                        >
                          <X size={11} color="#FAF5EE" />
                        </Pressable>
                      </View>
                    ))}
                  </ScrollView>
                )}

                {editorPreviewMode ? (
                  <FormattedTextView
                    text={editorBody || 'Nothing written yet.'}
                    formats={editorFormats}
                    dumpSnippets={editorDumpSnippets}
                    fontFamily={editorFont}
                    isPaperMode={editorPaperMode}
                    onOpenDump={() => setDumpModalVisible(true)}
                  />
                ) : (
                  <View style={{ flex: 1 }}>
                    <TextInput
                      ref={bodyInputRef}
                      style={[
                        styles.editorBodyInput,
                        font(editorFont, '400'),
                        editorFont === 'serif' ? { fontSize: 16.5, lineHeight: 25 } : null,
                        { color: editorTextColor }
                      ]}
                      placeholder={
                        editorType === 'entry'
                          ? "Start writing freely..."
                          : editorType === 'dream'
                            ? "Describe what you dreamed... corridors, sensations, symbols..."
                            : "Start writing freely..."
                      }
                      placeholderTextColor={editorPlaceholderColor}
                      multiline
                      autoFocus
                      {...(Platform.OS === 'web' ? { value: editorBody } : {})}
                      onChangeText={handleBodyChange}
                      onSelectionChange={handleBodySelectionChange}
                      selection={forcedSelection}
                      textAlignVertical="top"
                    >
                      {Platform.OS === 'web'
                        ? null
                        : editorSpans.map((span, idx) => (
                          <Text key={idx} style={spanTextStyle(span, editorFont, editorPaperMode)}>
                            {span.text}
                          </Text>
                        ))}
                    </TextInput>

                    {Platform.OS === 'web' && editorFormats.length > 0 && (
                      <Text style={[styles.toolbarWordCountText, { marginTop: 6 }]}>
                        Formatting is applied — tap Preview to see it on web.
                      </Text>
                    )}

                    {editorDumpSnippets.length > 0 && (
                      <View style={styles.activeSnippetsContainer}>
                        {editorDumpSnippets.map((ds, idx) => (
                          <View key={`dump_${idx}`} style={styles.activeDumpBadge}>
                            <Pressable
                              style={styles.activeDumpBadgeMain}
                              onPress={() => setDumpModalVisible(true)}
                              accessibilityLabel="Open Thought Dump"
                            >
                              <Text style={styles.activeDumpBadgeText} numberOfLines={1}>
                                {ds}
                              </Text>
                              <ThoughtDumpIcon size={12} color={Palette.warmApricot} />
                            </Pressable>
                            <Pressable
                              style={styles.activeSnippetRemove}
                              onPress={() => setEditorDumpSnippets((prev) => prev.filter((_, i) => i !== idx))}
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

            {!editorPreviewMode && hasSelection && selectedSnippet.trim().length > 0 && (
              <View style={styles.floatingSelectionBar}>
                <Pressable
                  style={styles.selectionDumpAction}
                  onPress={handleSendSelectionToDump}
                  accessibilityLabel="Send selected to Thought Dump"
                >
                  <ThoughtDumpIcon size={14} color="#0C0A09" />
                  <Text style={styles.selectionDumpActionText}>Thought Dump</Text>
                </Pressable>

                <View style={styles.selectionDivider} />

                <Pressable
                  style={[styles.selectionFormatAction, activeFormats.highlight ? styles.selectionFormatActionActive : null]}
                  onPress={handleHighlightSelection}
                  accessibilityLabel="Highlight selected text"
                >
                  <Highlighter size={13} color={Palette.warmApricot} />
                  <Text style={styles.selectionFormatActionText}>Highlight</Text>
                </Pressable>

                <Pressable
                  style={[styles.selectionFormatAction, activeFormats.bold ? styles.selectionFormatActionActive : null]}
                  onPress={handleBoldSelection}
                  accessibilityLabel="Bold selected text"
                >
                  <Bold size={13} color={activeFormats.bold ? Palette.warmApricot : '#FAF5EE'} />
                </Pressable>

                <Pressable
                  style={[styles.selectionFormatAction, activeFormats.italic ? styles.selectionFormatActionActive : null]}
                  onPress={handleItalicSelection}
                  accessibilityLabel="Italic selected text"
                >
                  <Italic size={13} color={activeFormats.italic ? Palette.warmApricot : '#FAF5EE'} />
                </Pressable>
              </View>
            )}

            <View style={[styles.editorToolbarDock, { borderTopColor: editorBorderColor }]}>
              <View style={styles.toolbarLeftGroup}>
                <Pressable
                  style={[styles.toolbarPillBtn, { backgroundColor: editorControlColor, borderColor: editorBorderColor }]}
                  onPress={() => {
                    const next = editorFont === 'sans' ? 'serif' : editorFont === 'serif' ? 'mono' : 'sans';
                    setEditorFont(next);
                  }}
                  accessibilityLabel="Switch font"
                >
                  <Type size={14} color={Palette.obsidianTextMuted} />
                  <Text style={styles.toolbarPillBtnText}>
                    {editorFont === 'serif' ? 'Serif' : editorFont === 'sans' ? 'Sans' : 'Mono'}
                  </Text>
                </Pressable>

                <Pressable
                  style={[{ ...styles.toolbarIconBtn, backgroundColor: editorControlColor, borderColor: editorBorderColor }, activeFormats.bold ? styles.toolbarIconBtnActive : null]}
                  onPress={handleBoldSelection}
                  accessibilityLabel="Toggle bold"
                >
                  <Bold size={15} color={activeFormats.bold ? Palette.warmApricot : Palette.obsidianTextMuted} />
                </Pressable>

                <Pressable
                  style={[{ ...styles.toolbarIconBtn, backgroundColor: editorControlColor, borderColor: editorBorderColor }, activeFormats.italic ? styles.toolbarIconBtnActive : null]}
                  onPress={handleItalicSelection}
                  accessibilityLabel="Toggle italic"
                >
                  <Italic size={15} color={activeFormats.italic ? Palette.warmApricot : Palette.obsidianTextMuted} />
                </Pressable>

                <Pressable
                  style={[{ ...styles.toolbarIconBtn, backgroundColor: editorControlColor, borderColor: editorBorderColor }, activeFormats.highlight ? styles.toolbarIconBtnActive : null]}
                  onPress={handleHighlightSelection}
                  accessibilityLabel="Highlight text"
                >
                  <Highlighter size={15} color={activeFormats.highlight ? Palette.warmApricot : editorAccent} />
                </Pressable>

                <Pressable
                  style={[styles.toolbarIconBtn, { backgroundColor: editorControlColor, borderColor: editorBorderColor }]}
                  onPress={() => setPhotoPickerVisible(true)}
                  accessibilityLabel="Add photo"
                >
                  <ImageIcon size={15} color={editorPaperMode ? '#526B60' : Palette.obsidianTextMuted} />
                </Pressable>

                <Pressable
                  style={[styles.toolbarIconBtn, { backgroundColor: editorControlColor, borderColor: editorBorderColor }]}
                  onPress={() => setEditorPaperMode((prev) => !prev)}
                  accessibilityLabel="Toggle paper / dark slate mode"
                >
                  {editorPaperMode ? (
                    <Moon size={15} color="#526B60" />
                  ) : (
                    <Sun size={15} color={Palette.obsidianTextMuted} />
                  )}
                </Pressable>

                <Pressable
                  style={[{ ...styles.toolbarPillBtn, backgroundColor: editorControlColor, borderColor: editorBorderColor }, editorPreviewMode ? styles.toolbarPreviewBtnActive : null]}
                  onPress={handleTogglePreview}
                  accessibilityLabel="Toggle formatted preview"
                >
                  {editorPreviewMode ? (
                    <Edit3 size={13} color={Palette.warmApricot} />
                  ) : (
                    <Eye size={13} color={editorPaperMode ? '#40515A' : Palette.obsidianTextMuted} />
                  )}
                  <Text style={[styles.toolbarPillBtnText, editorPreviewMode ? { color: Palette.warmApricot } : { color: editorTextColor }]}>
                    {editorPreviewMode ? 'Write' : 'Preview'}
                  </Text>
                </Pressable>
              </View>

              <Text style={[styles.toolbarWordCountText, { color: editorPaperMode ? '#71877C' : '#A89E96' }]}>
                {editorBody.trim() ? editorBody.trim().split(/\s+/).length : 0}w
              </Text>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={photoPickerVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setPhotoPickerVisible(false)}
      >
        <Pressable style={styles.modalBackdropOverlay} onPress={() => setPhotoPickerVisible(false)}>
          <View style={styles.photoPickerSheet}>
            <View style={styles.photoPickerHeader}>
              <Text style={styles.photoPickerTitle}>Attach Botanical Photo</Text>
              <Pressable onPress={() => setPhotoPickerVisible(false)}>
                <X size={18} color="#A89E96" />
              </Pressable>
            </View>
            <View style={styles.photoPickerGrid}>
              {SAMPLE_PHOTOS.map((sp) => (
                <Pressable
                  key={sp.id}
                  style={styles.photoPickerItem}
                  onPress={() => {
                    if (editorPhotos.length < 4) {
                      setEditorPhotos([...editorPhotos, sp.source]);
                    }
                    setPhotoPickerVisible(false);
                    showToast('Photo attached');
                  }}
                >
                  <Image source={sp.source} style={styles.photoPickerImage} contentFit="cover" transition={150} />
                  <Text style={styles.photoPickerItemLabel}>{sp.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Pressable>
      </Modal>

      {Boolean(toastMessage) && (
        <View style={styles.toastContainer} pointerEvents="none">
          <Check size={14} color="#FAF5EE" strokeWidth={2.5} />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      <CreateFolderModal
        visible={newFolderModalVisible}
        onClose={() => setNewFolderModalVisible(false)}
        onCreate={addFolder}
      />

      <Modal
        visible={searchModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setSearchModalVisible(false)}
      >
        <View style={styles.fullModalOverlay}>
          <View style={styles.searchModalSheet}>
            <View style={styles.searchHeaderBar}>
              <Search size={18} color="#A89E96" />
              <TextInput
                style={styles.searchModalInput}
                placeholder="Search entries, dreams, notes, dumps..."
                placeholderTextColor="#736B63"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
              <Pressable onPress={() => setSearchModalVisible(false)}>
                <X size={18} color="#FAF5EE" />
              </Pressable>
            </View>

            <ScrollView style={styles.searchResultsScroll} showsVerticalScrollIndicator={false}>
              {searchQuery.trim().length > 0 && (
                <View>
                  <Text style={styles.searchCategoryHeader}>Journal Entries ({filteredEntries.length})</Text>
                  {filteredEntries.map((e) => (
                    <View key={e.id} style={styles.searchResultRow}>
                      <Text style={styles.searchResultTitle}>{e.title}</Text>
                      <Text style={styles.searchResultDesc} numberOfLines={1}>{e.preview}</Text>
                    </View>
                  ))}

                  <Text style={styles.searchCategoryHeader}>Dreams ({filteredDreams.length})</Text>
                  {filteredDreams.map((d) => (
                    <View key={d.id} style={styles.searchResultRow}>
                      <Text style={styles.searchResultTitle}>{d.title}</Text>
                      <Text style={styles.searchResultDesc} numberOfLines={1}>{d.preview}</Text>
                    </View>
                  ))}

                  <Text style={styles.searchCategoryHeader}>Notes ({filteredNotes.length})</Text>
                  {filteredNotes.map((n) => (
                    <View key={n.id} style={styles.searchResultRow}>
                      <Text style={styles.searchResultTitle}>{n.title}</Text>
                      <Text style={styles.searchResultDesc} numberOfLines={1}>{n.preview}</Text>
                    </View>
                  ))}

                  <Text style={styles.searchCategoryHeader}>Thought Dumps ({filteredDumps.length})</Text>
                  {filteredDumps.map((dm) => (
                    <View key={dm.id} style={styles.searchResultRow}>
                      <Text style={styles.searchResultDesc} numberOfLines={2}>{dm.text}</Text>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  mainScreenWrapper: {
    flex: 1,
    position: 'relative',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: Spacing.base,
    paddingBottom: 120,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 24,
    color: '#FAF5EE',
    letterSpacing: -0.3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerActionButton: {
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentTabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 16,
    marginTop: 4,
    paddingHorizontal: 8,
  },
  segmentTabItem: {
    paddingVertical: 10,
    position: 'relative',
  },
  segmentTabText: {
    ...font('sans', '400'),
    fontSize: 14,
  },
  segmentTabTextActive: {
    ...font('sans', '600'),
    color: '#FAF5EE',
  },
  segmentTabTextInactive: {
    ...font('sans', '400'),
    color: '#A89E96',
  },
  activeUnderline: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 2.5,
    borderRadius: 1.5,
    backgroundColor: Palette.warmApricot,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionHeaderRowSimple: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeadingSerif: {
    ...font('serif', '600'),
    fontSize: 20,
    color: '#FAF5EE',
    letterSpacing: -0.3,
  },
  seeAllText: {
    ...font('sans', '400'),
    fontSize: 13,
    color: '#A89E96',
  },
  cardsStack: {
    gap: 13,
    marginBottom: Spacing.xl,
  },
  journalCardSurface: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingVertical: 8.5,
    paddingHorizontal: 14,
  },
  cardTitleSerif: {
    ...font('serif', '600'),
    fontSize: 14.5,
    color: '#FAF5EE',
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  cardContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardTextCol: {
    flex: 1,
  },
  cardPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  cardDumpMarkerBadge: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(212, 163, 115, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardPhotoThumbnail: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardBodyPreview: {
    ...font('sans'),
    fontSize: 12.5,
    lineHeight: 17,
    color: '#C8BEB5',
  },
  cardBodyPreviewSerif: {
    ...font('serif'),
    fontSize: 12.5,
    lineHeight: 17,
    color: '#C8BEB5',
  },
  dreamCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  dreamThemeIconSlot: {
    marginLeft: 8,
  },
  noteCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  noteFolderIconSlot: {
    marginLeft: 8,
  },
  folderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 11,
    marginBottom: 24,
  },
  floatingQuickAddButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Palette.ctaBg,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    zIndex: 99,
  },
  sheetCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'flex-end',
  },
  thoughtDumpSheet: {
    height: '90%',
    backgroundColor: '#14100D',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 20,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  thoughtDumpTitle: {
    ...font('serif', '600'),
    fontSize: 22,
    color: '#FAF5EE',
  },
  thoughtDumpSubtitle: {
    ...font('sans', '400'),
    fontSize: 13,
    color: '#A89E96',
    marginTop: 2,
  },
  dumpInputContainer: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 14,
    minHeight: 120,
    marginBottom: 20,
  },
  dumpTextInput: {
    ...font('sans', '400'),
    fontSize: 14.5,
    lineHeight: 21,
    color: '#FAF5EE',
    flex: 1,
    minHeight: 65,
  },
  dumpInputFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  dumpSavePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
  },
  dumpSavePillActive: {
    backgroundColor: Palette.warmApricot,
  },
  dumpSavePillText: {
    ...font('sans', '600'),
    fontSize: 12.5,
    color: '#0C0A09',
  },
  streamHeading: {
    ...font('serif', '600'),
    fontSize: 16,
    color: '#FAF5EE',
    marginBottom: 12,
  },
  dumpStreamScroll: {
    flex: 1,
  },
  dumpCardItem: {
    backgroundColor: '#1E1712',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    padding: 14,
    marginBottom: 10,
  },
  dumpCardText: {
    ...font('sans', '400'),
    fontSize: 14,
    lineHeight: 20,
    color: '#E5DDD0',
    marginBottom: 8,
  },
  dumpCardMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dumpCardMeta: {
    ...font('mono', '400'),
    fontSize: 10.5,
    color: '#736B63',
  },
  editorSheetContainer: {
    height: '94%',
    backgroundColor: '#14100D',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 18,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
  },
  editorSheetPaper: {
    backgroundColor: '#E6F2EC',
    borderTopColor: '#C7DED2',
    borderColor: '#C7DED2',
  },
  editorCanvasPaper: {
    backgroundColor: '#F7FBF8',
    borderColor: '#C8DDD2',
    borderWidth: 1,
  },
  editorThemeToggleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  editorHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  editorCancelButton: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  editorCancelText: {
    ...font('sans', '400'),
    fontSize: 14,
    color: '#A89E96',
  },
  editorModalTitle: {
    ...font('serif', '600'),
    fontSize: 16,
    color: '#FAF5EE',
  },
  editorHeaderRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  editorDeleteButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(200, 102, 88, 0.12)',
  },
  editorSaveButton: {
    backgroundColor: '#FAF5EE',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 12,
  },
  editorSaveText: {
    ...font('sans', '600'),
    fontSize: 13.5,
    color: '#0C0A09',
  },
  editorScrollBody: {
    flex: 1,
  },
  configStripContainer: {
    marginBottom: 12,
  },
  configStripLabel: {
    ...font('mono', '500'),
    fontSize: 10.5,
    letterSpacing: 1.1,
    color: '#A89E96',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  pillsScrollRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modeSelectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 18,
  },
  modeSelectPillText: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: '#A89E96',
  },
  folderSelectPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianSurface,
  },
  folderSelectPillActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.12)',
  },
  folderSelectPillText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: '#A89E96',
  },
  folderSelectPillTextActive: {
    ...font('sans', '600'),
    color: '#FAF5EE',
  },
  themePaletteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 3,
  },
  themeColorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  themeColorDotActive: {
    borderWidth: 2.5,
    borderColor: '#FAF5EE',
    transform: [{ scale: 1.15 }],
  },
  editorCanvasSurface: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianSurface,
    padding: 14,
    minHeight: 260,
    marginBottom: 12,
  },
  editorTitleInput: {
    ...font('serif', '600'),
    fontSize: 23,
    color: '#FAF5EE',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    paddingBottom: 8,
  },
  photosAttachmentRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  photoThumbWrapper: {
    position: 'relative',
    width: 58,
    height: 58,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  photoThumbImage: {
    width: '100%',
    height: '100%',
  },
  photoRemoveBtn: {
    position: 'absolute',
    top: 3,
    right: 3,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderRadius: 8,
    padding: 2,
  },
  editorBodyInput: {
    color: '#FAF5EE',
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderColor: 'transparent',
    flex: 1,
    minHeight: 260,
    fontSize: 15.5,
    lineHeight: 25,
  },
  richTextContainer: {
    minHeight: 260,
    paddingVertical: 4,
  },
  spanHighlight: {
    backgroundColor: 'rgba(227, 194, 107, 0.3)',
    color: '#FAF5EE',
    borderRadius: 4,
  },
  spanHighlightPaper: {
    backgroundColor: '#F5E7A9',
    color: '#263D35',
    borderRadius: 4,
  },
  spanDumpHighlight: {
    backgroundColor: 'rgba(212, 163, 115, 0.32)',
    color: '#FAF5EE',
    borderRadius: 4,
  },
  spanDumpHighlightPaper: {
    backgroundColor: '#E8D8C8',
    color: '#263D35',
    borderRadius: 4,
  },
  inlineDumpTriggerSymbol: {
    fontSize: 11,
    color: Palette.warmApricot,
  },
  activeSnippetsContainer: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activeDumpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 163, 115, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.45)',
    borderRadius: 10,
    paddingLeft: 8,
    paddingRight: 4,
    paddingVertical: 4,
    gap: 6,
    maxWidth: '100%',
  },
  activeDumpBadgeMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  activeDumpBadgeText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: '#FAF5EE',
    maxWidth: 200,
  },
  activeHighlightBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(227, 194, 107, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(227, 194, 107, 0.45)',
    borderRadius: 10,
    paddingLeft: 8,
    paddingRight: 4,
    paddingVertical: 4,
    gap: 6,
    maxWidth: '100%',
  },
  activeHighlightBadgeText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: '#FAF5EE',
    maxWidth: 200,
  },
  activeSnippetRemove: {
    padding: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dumpPillListContainer: {
    marginTop: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    gap: 8,
  },
  dumpPillListHeader: {
    ...font('mono', '500'),
    fontSize: 10,
    letterSpacing: 1.1,
    color: Palette.warmApricot,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  dumpMarkerFooterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(212, 163, 115, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.35)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  dumpMarkerFooterText: {
    flex: 1,
    ...font('sans', '400'),
    fontSize: 12.5,
    color: '#FAF5EE',
  },
  dumpMarkerFooterAction: {
    ...font('sans', '600'),
    fontSize: 11,
    color: Palette.warmApricot,
  },
  floatingSelectionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#261F1A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 8,
    gap: 8,
    alignSelf: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 8,
  },
  selectionDumpAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Palette.warmApricot,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  selectionDumpActionText: {
    ...font('sans', '600'),
    fontSize: 11.5,
    color: '#0C0A09',
  },
  selectionDivider: {
    width: 1,
    height: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  selectionFormatAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
  },
  selectionFormatActionActive: {
    backgroundColor: 'rgba(212, 163, 115, 0.22)',
  },
  selectionFormatActionText: {
    ...font('sans', '500'),
    fontSize: 11.5,
    color: Palette.warmApricot,
  },
  editorToolbarDock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Palette.obsidianBorder,
    gap: 8,
  },
  toolbarLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    flex: 1,
  },
  toolbarPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
  },
  toolbarPreviewBtnActive: {
    backgroundColor: 'rgba(212, 163, 115, 0.15)',
    borderColor: 'rgba(212, 163, 115, 0.4)',
  },
  toolbarPillBtnText: {
    ...font('sans', '500'),
    fontSize: 11.5,
    color: '#FAF5EE',
  },
  toolbarIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
  },
  toolbarIconBtnActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  toolbarWordCountText: {
    ...font('mono', '400'),
    fontSize: 11,
    color: '#A89E96',
  },
  modalBackdropOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  photoPickerSheet: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#18120E',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 16,
  },
  photoPickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  photoPickerTitle: {
    ...font('serif', '600'),
    fontSize: 15.5,
    color: '#FAF5EE',
  },
  photoPickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  photoPickerItem: {
    width: '48%',
    alignItems: 'center',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
  },
  photoPickerImage: {
    width: '100%',
    height: 64,
    borderRadius: 8,
    marginBottom: 6,
  },
  photoPickerItemLabel: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: '#C8BEB5',
  },
  toastContainer: {
    position: 'absolute',
    bottom: 84,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#241C16',
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    zIndex: 9999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  toastText: {
    ...font('sans', '500'),
    fontSize: 12.5,
    color: '#FAF5EE',
  },
  searchModalSheet: {
    height: '90%',
    backgroundColor: Palette.obsidianBg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 20,
  },
  searchHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    marginBottom: 16,
  },
  searchModalInput: {
    flex: 1,
    ...font('sans', '400'),
    fontSize: 14.5,
    color: '#FAF5EE',
  },
  searchResultsScroll: {
    flex: 1,
  },
  searchCategoryHeader: {
    ...font('mono', '400'),
    fontSize: 11,
    letterSpacing: 1.2,
    color: Palette.warmApricot,
    marginTop: 14,
    marginBottom: 8,
  },
  searchResultRow: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 12,
    marginBottom: 8,
  },
  searchResultTitle: {
    ...font('serif', '600'),
    fontSize: 15,
    color: '#FAF5EE',
    marginBottom: 4,
  },
  searchResultDesc: {
    ...font('sans', '400'),
    fontSize: 13,
    color: '#C8BEB5',
  },
  heroFrame: {
    width: '100%',
    overflow: 'hidden',
    marginBottom: 18,
  },
  dayLabelMono: {
    ...font('mono'),
    fontSize: 11,
    letterSpacing: 1.2,
    color: '#A89E96',
    marginBottom: 12,
  },
  cardTimestampMono: {
    ...font('mono'),
    fontSize: 10,
    color: '#A89E96',
    letterSpacing: 0.5,
  },
});
