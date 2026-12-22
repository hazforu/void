import React, { useState, useMemo, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Platform
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  Search,
  Plus,
  X,
  Check,
  Sun,
  Sunrise,
  Moon,
  Eye,
  Flower2,
  CloudMoon,
  RotateCcw,
  Camera,
  DoorOpen,
  ArrowUpRight,
  Pin,
  PinOff,
  FolderInput,
  Info,
  Trash2
} from 'lucide-react-native';
import { useFocusedHardwareBack } from '@/utils/useHardwareBack';

import { Palette } from '@/constants/Colors';
import { font, FontFamily, Radius, Spacing } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';
import {
  useJournalStore,
  JournalEntry,
  DreamEntry,
  deriveEntryDisplay,
  getCardSubtitle,
  getCardAccentEdgeStyle,
  formatFullDateTime,
  formatEntryTime,
  groupEntriesByDate,
  pickEditorFields
} from '@/constants/JournalStore';
import { useFolders } from '@/constants/FoldersStore';
import { addNewTask } from '@/constants/TasksStore';
import {
  FolderCard,
  FolderIconBadge,
  NewFolderTile,
  CreateFolderModal,
  renderNoteFolderIcon
} from '@/components/FolderCard';
import { JournalEditor, JournalEditorSaveData, ThoughtDumpIcon } from '@/components/journal/JournalEditor';
import { ThoughtDumpModal } from '@/components/journal/ThoughtDumpModal';
import { AnimatedPagerView, PagerTabBar, usePagerNav } from '@/components/navigation/PagerTabs';
import { EditorBlock } from '@/components/richText';
import { SearchMatch } from '@/components/SearchMatch';
import { formatLocalDate, formatRelativeDayTag } from '@/utils/date';
import { resolveJournalPhotoUri } from '@/utils/media';

type JournalSegment = 'daily' | 'dream' | 'notes';
const SEGMENTS: JournalSegment[] = ['daily', 'dream', 'notes'];

interface NoteItem {
  id: string;
  folder?: string;
  title: string;
  preview: string;
  dateTag: string;
  createdAt?: string;
  categoryColor: string;
  isWritingType?: boolean;
  pinned?: boolean;
  photos?: (number | string)[];
  fontFamily?: FontFamily;
  fontSize?: number;
  dumpSnippets?: string[];
  formats?: any[];
  blocks?: EditorBlock[];
}

const HERO = {
  daily: require('@/assets/illustration/dailyjournal.illustration.webp'),
  dream: require('@/assets/illustration/dream.illustration.webp'),
  notes: require('@/assets/illustration/notes.illustration.webp'),
} as const;

function HeroImage({ hero }: { hero: any }) {
  const { contentWidth } = useScale();
  return (
    <View style={[styles.heroFrame, { width: contentWidth }]}>
      <Image
        source={hero}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={150}
      />
    </View>
  );
}

export default function JournalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeSegment, setActiveSegment] = useState<JournalSegment>('daily');
  const pager = usePagerNav({
    onIndexChange: (i) => setActiveSegment(SEGMENTS[i]),
  });

  const {
    journalEntries,
    dreamEntries,
    setJournalEntries,
    setDreamEntries
  } = useJournalStore();

  const {
    folders,
    notes,
    dumpItems,
    addFolder,
    setNotes,
    addDumpItem
  } = useFolders();

  const [selectedFolderFilter, setSelectedFolderFilter] = useState<string | null>(null);
  const displayFolders = folders.slice(0, 3);

  useFocusedHardwareBack(() => {
    if (selectedFolderFilter) {
      setSelectedFolderFilter(null);
      return true;
    }
    return false;
  });

  const [dumpModalVisible, setDumpModalVisible] = useState(false);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [editorModalVisible, setEditorModalVisible] = useState(false);
  const [newFolderModalVisible, setNewFolderModalVisible] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState<'all' | 'pinned' | 'entries' | 'dreams' | 'notes' | 'dumps'>('all');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [editorType, setEditorType] = useState<'entry' | 'dream' | 'note'>('entry');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [actionTarget, setActionTarget] = useState<{ type: 'entry' | 'dream' | 'note'; item: any } | null>(null);
  const [showMoveFolders, setShowMoveFolders] = useState(false);
  const [showInfoDetails, setShowInfoDetails] = useState(false);

  const [showAllDaily, setShowAllDaily] = useState(false);
  const [showAllDreams, setShowAllDreams] = useState(false);

  const [undoItem, setUndoItem] = useState<{
    type: 'entry' | 'dream' | 'note';
    item: any;
    message: string;
  } | null>(null);
  const undoTimerRef = useRef<any>(null);

  const triggerUndoToast = (type: 'entry' | 'dream' | 'note', item: any, message: string) => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoItem({ type, item, message });
    undoTimerRef.current = setTimeout(() => {
      setUndoItem(null);
    }, 4500);
  };

  const handleExecuteUndo = () => {
    if (!undoItem) return;
    if (undoItem.type === 'entry') {
      setJournalEntries((prev) => [undoItem.item, ...prev]);
    } else if (undoItem.type === 'dream') {
      setDreamEntries((prev) => [undoItem.item, ...prev]);
    } else {
      setNotes((prev) => [undoItem.item, ...prev]);
    }
    setUndoItem(null);
    showToast('Restored');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const handleFloatingAdd = () => {
    setEditingItem(null);
    if (activeSegment === 'daily') {
      setEditorType('entry');
    } else if (activeSegment === 'dream') {
      setEditorType('dream');
    } else {
      setEditorType('note');
    }
    setEditorModalVisible(true);
  };

  const handleSaveFromEditor = (data: JournalEditorSaveData, options?: { keepOpen?: boolean }) => {
    const isEditing = Boolean(data.id);
    const keepOpen = Boolean(options?.keepOpen);
    const nowIso = new Date().toISOString();

    if (editorType === 'entry') {
      if (isEditing) {
        setJournalEntries((prev) =>
          prev.map((e) =>
            e.id === data.id
              ? { ...e, ...pickEditorFields(data, e.pinned), updatedAt: nowIso, moodColor: data.moodColor }
              : e
          )
        );
        if (!keepOpen) showToast('Entry updated');
      } else {
        setJournalEntries((prev) => [
          { id: `entry_${Date.now()}`, ...pickEditorFields(data), createdAt: nowIso, moodColor: data.moodColor },
          ...prev
        ]);
        showToast('Entry saved');
      }
    } else if (editorType === 'dream') {
      if (isEditing) {
        setDreamEntries((prev) =>
          prev.map((d) =>
            d.id === data.id
              ? {
                ...d,
                ...pickEditorFields(data, d.pinned),
                updatedAt: nowIso,
                theme: data.dreamTheme || d.theme,
                moodColor: data.moodColor
              }
              : d
          )
        );
        if (!keepOpen) showToast('Dream updated');
      } else {
        setDreamEntries((prev) => [
          {
            id: `dream_${Date.now()}`,
            ...pickEditorFields(data),
            createdAt: nowIso,
            theme: data.dreamTheme || 'lucid',
            moodColor: data.moodColor
          },
          ...prev
        ]);
        showToast('Dream saved');
      }
    } else {
      const matchedFolder = folders.find(
        (f) => f.name.trim().toLowerCase() === (data.folder || '').trim().toLowerCase()
      );
      const isWriting = Boolean(matchedFolder?.isWritingType);
      if (isEditing) {
        setNotes((prev) =>
          prev.map((n) =>
            n.id === data.id
              ? {
                ...n,
                ...pickEditorFields(data, n.pinned),
                updatedAt: nowIso,
                folder: data.folder,
                isWritingType: isWriting,
                categoryColor: data.moodColor || ''
              }
              : n
          )
        );
        if (!keepOpen) showToast('Note updated');
      } else {
        setNotes((prev) => [
          {
            id: `note_${Date.now()}`,
            folder: data.folder || folders[0]?.name || 'Ideas',
            ...pickEditorFields(data),
            dateTag: formatRelativeDayTag(nowIso),
            createdAt: nowIso,
            categoryColor: data.moodColor || '',
            isWritingType: isWriting
          },
          ...prev
        ]);
        showToast('Note saved');
      }
    }

    if (!keepOpen) {
      setEditorModalVisible(false);
      setEditingItem(null);
    }
  };

  const deleteByType = (type: 'entry' | 'dream' | 'note', id: string) => {
    if (type === 'entry') {
      const target = journalEntries.find((e) => e.id === id);
      if (target) {
        setJournalEntries((prev) => prev.filter((e) => e.id !== id));
        triggerUndoToast('entry', target, 'Entry deleted');
      }
    } else if (type === 'dream') {
      const target = dreamEntries.find((d) => d.id === id);
      if (target) {
        setDreamEntries((prev) => prev.filter((d) => d.id !== id));
        triggerUndoToast('dream', target, 'Dream deleted');
      }
    } else {
      const target = notes.find((n) => n.id === id);
      if (target) {
        setNotes((prev) => prev.filter((n) => n.id !== id));
        triggerUndoToast('note', target, 'Note deleted');
      }
    }
  };

  const handleDeleteItem = (id: string) => deleteByType(editorType, id);

  const togglePinTarget = (type: 'entry' | 'dream' | 'note', id: string) => {
    let nextPinned = false;
    const toggle = <T extends { id: string; pinned?: boolean }>(list: T[]) =>
      list.map((item) => {
        if (item.id !== id) return item;
        nextPinned = !item.pinned;
        return { ...item, pinned: nextPinned };
      });
    if (type === 'entry') setJournalEntries(toggle);
    else if (type === 'dream') setDreamEntries(toggle);
    else setNotes(toggle);
    showToast(nextPinned ? 'Pinned to top' : 'Unpinned');
  };

  const moveNoteToFolder = (noteId: string, folderName: string) => {
    const matched = folders.find((f) => f.name.trim().toLowerCase() === folderName.trim().toLowerCase());
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? { ...n, folder: matched?.name || folderName, isWritingType: Boolean(matched?.isWritingType) }
          : n
      )
    );
    showToast(`Moved to ${matched?.name || folderName}`);
  };

  const convertQuickNote = (note: NoteItem, target: 'todo' | 'entry' | 'dream') => {
    const createdAt = note.createdAt || new Date().toISOString();
    const createdDate = new Date(createdAt);
    const richFields = {
      pinned: note.pinned,
      photos: note.photos,
      fontFamily: note.fontFamily,
      fontSize: note.fontSize,
      dumpSnippets: note.dumpSnippets,
      formats: note.formats,
      blocks: note.blocks
    };
    const base = {
      id: note.id,
      title: note.title,
      preview: note.preview,
      createdAt,
      dateTag: note.dateTag || formatRelativeDayTag(createdAt),
      ...richFields
    };
    if (target === 'todo') {
      addNewTask({
        title: note.title,
        description: note.preview === note.title ? undefined : note.preview,
        dueDate: formatLocalDate(createdDate),
        reminder: 'None',
        priority: 'Medium',
        list: 'Personal',
        completed: false,
        subtasks: []
      });
    } else if (target === 'entry') {
      setJournalEntries((prev) => [base, ...prev.filter((e) => e.id !== note.id)]);
    } else {
      setDreamEntries((prev) => [
        { ...base, theme: 'memories' as const },
        ...prev.filter((d) => d.id !== note.id)
      ]);
    }
    setNotes((prev) => prev.filter((n) => n.id !== note.id));
    showToast(
      target === 'todo'
        ? 'Moved to To-do'
        : target === 'entry'
          ? 'Moved to Journal'
          : 'Moved to Dream'
    );
  };

  const openActionsFor = (type: 'entry' | 'dream' | 'note', item: any) => {
    setShowMoveFolders(false);
    setShowInfoDetails(false);
    setActionTarget({ type, item });
  };

  const renderDailyTimeIcon = (isoString?: string) => {
    const d = isoString ? new Date(isoString) : new Date();
    const h = isNaN(d.getTime()) ? 12 : d.getHours();
    if (h >= 5 && h < 11) {
      return <Sunrise size={16} color="#EDE4D8" strokeWidth={1.6} />;
    }
    if (h >= 11 && h < 18) {
      return <Sun size={16} color="#EDE4D8" strokeWidth={1.6} />;
    }
    return <Moon size={16} color="#EDE4D8" strokeWidth={1.6} />;
  };

  const getDreamThemeMeta = (theme: DreamEntry['theme']): { icon: React.ReactNode; label: string } | null => {
    switch (theme) {
      case 'lucid':
        return { icon: <Eye size={17} color="#EDE4D8" strokeWidth={1.6} />, label: 'Lucid' };
      case 'happy':
        return { icon: <Flower2 size={17} color="#EDE4D8" strokeWidth={1.6} />, label: 'Peaceful' };
      case 'nightmare':
        return { icon: <CloudMoon size={17} color="#EDE4D8" strokeWidth={1.6} />, label: 'Nightmare' };
      case 'recurring':
        return { icon: <RotateCcw size={17} color="#EDE4D8" strokeWidth={1.6} />, label: 'Recurring' };
      case 'memories':
        return { icon: <Camera size={17} color="#EDE4D8" strokeWidth={1.6} />, label: 'Memories' };
      case 'surreal':
        return { icon: <DoorOpen size={17} color="#EDE4D8" strokeWidth={1.6} />, label: 'Surreal' };
      default:
        return null;
    }
  };

  const displayedJournalEntries = useMemo(() => {
    return showAllDaily ? journalEntries : journalEntries.slice(0, 20);
  }, [journalEntries, showAllDaily]);

  const pinnedDaily = useMemo(() => displayedJournalEntries.filter((e) => e.pinned), [displayedJournalEntries]);
  const groupedDaily = useMemo(() => {
    return groupEntriesByDate(displayedJournalEntries.filter((e) => !e.pinned));
  }, [displayedJournalEntries]);

  const displayedDreamEntries = useMemo(() => {
    return showAllDreams ? dreamEntries : dreamEntries.slice(0, 20);
  }, [dreamEntries, showAllDreams]);

  const pinnedDreams = useMemo(() => displayedDreamEntries.filter((d) => d.pinned), [displayedDreamEntries]);
  const groupedDreams = useMemo(() => {
    return groupEntriesByDate(displayedDreamEntries.filter((d) => !d.pinned));
  }, [displayedDreamEntries]);

  const displayedNotes = useMemo(() => {
    if (!selectedFolderFilter) return notes;
    return notes.filter(
      (n) => (n.folder || '').trim().toLowerCase() === selectedFolderFilter.trim().toLowerCase()
    );
  }, [notes, selectedFolderFilter]);

  const pinnedNotes = useMemo(() => displayedNotes.filter((n) => n.pinned), [displayedNotes]);
  const unpinnedNotes = useMemo(() => displayedNotes.filter((n) => !n.pinned), [displayedNotes]);

  const editorItems = useMemo(() => {
    if (editorType === 'entry') {
      return [...pinnedDaily, ...groupedDaily.flatMap((g) => g.items)];
    }
    if (editorType === 'dream') {
      return [...pinnedDreams, ...groupedDreams.flatMap((g) => g.items)];
    }
    return [...pinnedNotes, ...unpinnedNotes];
  }, [editorType, pinnedDaily, groupedDaily, pinnedDreams, groupedDreams, pinnedNotes, unpinnedNotes]);

  const q = searchQuery.trim().toLowerCase();

  const matchSearch = (item: { title: string; preview: string; createdAt?: string; pinned?: boolean }) => {
    if (searchCategory === 'pinned' && !item.pinned) return false;
    if (!q) return true;
    const display = deriveEntryDisplay(item.title, item.preview, item.createdAt);
    return (
      display.title.toLowerCase().includes(q) ||
      (item.preview || '').toLowerCase().includes(q)
    );
  };

  const filteredEntries = journalEntries.filter(matchSearch);
  const filteredDreams = dreamEntries.filter(matchSearch);
  const filteredNotes = notes.filter(matchSearch);
  const filteredDumps =
    searchCategory === 'pinned' ? [] : dumpItems.filter((dm) => dm.text.toLowerCase().includes(q));

  const renderEntryCard = ({
    keyId,
    borderColor,
    title,
    preview,
    photos,
    timeLabel,
    leftIcon,
    metaLabel,
    serifPreview,
    onPress,
    onLongPress
  }: {
    keyId: string;
    borderColor?: string;
    title: string;
    preview?: string;
    photos?: (number | string)[];
    timeLabel: string;
    leftIcon?: React.ReactNode;
    metaLabel?: string;
    serifPreview?: boolean;
    onPress: () => void;
    onLongPress?: () => void;
  }) => {
    const rightMeta = [metaLabel, timeLabel].filter(Boolean).join(' · ');
    const subtitle = getCardSubtitle(preview || '', photos?.length);
    return (
      <Pressable
        key={keyId}
        style={[styles.journalCardSurface, getCardAccentEdgeStyle(borderColor)]}
        onPress={onPress}
        onLongPress={() => {
          if (!onLongPress) return;
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => { });
          onLongPress();
        }}
        delayLongPress={300}
      >
        <View style={styles.cardContentRow}>
          {Boolean(leftIcon) && <View style={styles.cardLeftEmblem}>{leftIcon}</View>}
          <View style={styles.cardTextCol}>
            <Text style={styles.cardTitleSerif} numberOfLines={1} ellipsizeMode="tail">
              {title}
            </Text>
            <Text
              style={
                subtitle.isPlaceholder
                  ? styles.cardBodyPreviewPlaceholder
                  : serifPreview
                    ? styles.cardBodyPreviewSerif
                    : styles.cardBodyPreview
              }
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {subtitle.text}
            </Text>
          </View>
          {Boolean(rightMeta) && (
            <Text style={styles.cardRightMetaText} numberOfLines={1} ellipsizeMode="middle">
              {rightMeta}
            </Text>
          )}
          {Boolean(photos?.length) && (
            <Image
              source={resolveJournalPhotoUri(photos![0])}
              style={styles.cardPhotoThumbnail}
              contentFit="cover"
              transition={150}
            />
          )}
        </View>
      </Pressable>
    );
  };

  const openEditorFor = (type: 'entry' | 'dream' | 'note', item: any) => {
    setEditingItem(item);
    setEditorType(type);
    setEditorModalVisible(true);
  };

  const renderDailyItem = (entry: JournalEntry) => {
    const display = deriveEntryDisplay(entry.title, entry.preview, entry.createdAt);
    return renderEntryCard({
      keyId: entry.id,
      borderColor: entry.moodColor,
      title: display.title,
      preview: display.preview,
      photos: entry.photos,
      leftIcon: renderDailyTimeIcon(entry.createdAt),
      timeLabel: formatEntryTime(entry.createdAt),
      onPress: () => openEditorFor('entry', entry),
      onLongPress: () => openActionsFor('entry', entry)
    });
  };

  const renderDreamItem = (dream: DreamEntry) => {
    const themeMeta = getDreamThemeMeta(dream.theme);
    const display = deriveEntryDisplay(dream.title, dream.preview, dream.createdAt);
    return renderEntryCard({
      keyId: dream.id,
      borderColor: dream.moodColor,
      title: display.title,
      preview: display.preview,
      photos: dream.photos,
      leftIcon: themeMeta?.icon || <CloudMoon size={17} color="#EDE4D8" strokeWidth={1.6} />,
      metaLabel: themeMeta?.label,
      timeLabel: formatEntryTime(dream.createdAt) || '7:00 AM',
      onPress: () => openEditorFor('dream', dream),
      onLongPress: () => openActionsFor('dream', dream)
    });
  };

  const renderNoteItem = (note: NoteItem) => {
    const display = deriveEntryDisplay(note.title, note.preview, note.createdAt);
    return renderEntryCard({
      keyId: note.id,
      borderColor: note.categoryColor,
      title: display.title,
      preview: display.preview,
      photos: note.photos,
      serifPreview: note.isWritingType,
      leftIcon: renderNoteFolderIcon(note.folder || 'Notes', 16, '#EDE4D8'),
      metaLabel: selectedFolderFilter ? undefined : note.folder,
      timeLabel: formatRelativeDayTag(note.createdAt, note.dateTag),
      onPress: () => openEditorFor('note', note),
      onLongPress: () => openActionsFor('note', note)
    });
  };

  const recordRecentSearch = (rawQuery: string) => {
    const cleaned = rawQuery.trim();
    if (!cleaned) return;
    setRecentSearches((prev) => [cleaned, ...prev.filter((x) => x.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6));
  };

  return (
    <View style={[styles.mainScreenWrapper, { backgroundColor: Palette.obsidianBg }]}>
      <View style={[styles.headerWrap, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Journal</Text>
          <View style={styles.headerActions}>
            <Pressable
              style={styles.headerActionButton}
              onPress={() => setSearchModalVisible(true)}
              accessibilityLabel="Search journal"
            >
              <Search size={19} color="#A89E96" strokeWidth={1.6} />
            </Pressable>

            <Pressable
              style={styles.headerActionButton}
              onPress={() => setDumpModalVisible(true)}
              accessibilityLabel="Open Thought Dump"
            >
              <ThoughtDumpIcon size={19} color="#A89E96" />
            </Pressable>
          </View>
        </View>
        <PagerTabBar
          labels={['Daily', 'Dream', 'Notes']}
          position={pager.position}
          onPress={pager.goTo}
          style={styles.segmentTabBar}
          textStyle={styles.segmentTabText}
          activeColor="#FAF5EE"
          inactiveColor={Palette.obsidianTextSubtle}
          underlineColor={Palette.warmApricot}
        />
      </View>

      <AnimatedPagerView
        ref={pager.pagerRef}
        style={styles.container}
        initialPage={0}
        offscreenPageLimit={2}
        overScrollMode="never"
        onPageScroll={pager.onPageScroll}
        onPageScrollStateChanged={pager.onPageScrollStateChanged}
        onPageSelected={pager.onPageSelected}
      >
        <View key="daily" collapsable={false} style={styles.page}>
          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            <View>
              <HeroImage hero={HERO.daily} />

              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeadingSerif}>Recent Entries</Text>
                {journalEntries.length > 20 && (
                  <Pressable
                    onPress={() => setShowAllDaily((prev) => !prev)}
                    accessibilityLabel="Toggle view all entries"
                  >
                    <Text style={styles.seeAllText}>
                      {showAllDaily ? 'Show less' : `See all (${journalEntries.length})`}
                    </Text>
                  </Pressable>
                )}
              </View>

              {pinnedDaily.length === 0 && groupedDaily.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyTitle}>Your pages are waiting</Text>
                  <Text style={styles.emptySubtitle}>Tap the + icon to begin your first entry.</Text>
                </View>
              ) : (
                <>
                  {pinnedDaily.length > 0 && (
                    <View style={styles.dateGroupBlock}>
                      <View style={styles.pinnedSectionHeader}>
                        <Pin size={12} color={Palette.warmApricot} strokeWidth={2.2} />
                        <Text style={styles.pinnedSectionLabel}>Pinned</Text>
                      </View>
                      <View style={styles.cardsStack}>{pinnedDaily.map(renderDailyItem)}</View>
                    </View>
                  )}

                  {groupedDaily.map((group) => (
                    <View key={group.dateTitle} style={styles.dateGroupBlock}>
                      <Text style={styles.dayLabelMono}>{group.dateTitle}</Text>
                      <View style={styles.cardsStack}>{group.items.map(renderDailyItem)}</View>
                    </View>
                  ))}
                </>
              )}
            </View>
          </ScrollView>
        </View>
        <View key="dream" collapsable={false} style={styles.page}>
          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            <View>
              <HeroImage hero={HERO.dream} />

              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeadingSerif}>Recent Dreams</Text>
                {dreamEntries.length > 20 && (
                  <Pressable
                    onPress={() => setShowAllDreams((prev) => !prev)}
                    accessibilityLabel="Toggle view all dreams"
                  >
                    <Text style={styles.seeAllText}>
                      {showAllDreams ? 'Show less' : `See all (${dreamEntries.length})`}
                    </Text>
                  </Pressable>
                )}
              </View>

              {pinnedDreams.length === 0 && groupedDreams.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyTitle}>No dreams recorded yet</Text>
                  <Text style={styles.emptySubtitle}>Tap the + icon to capture night visions.</Text>
                </View>
              ) : (
                <>
                  {pinnedDreams.length > 0 && (
                    <View style={styles.dateGroupBlock}>
                      <View style={styles.pinnedSectionHeader}>
                        <Pin size={12} color={Palette.warmApricot} strokeWidth={2.2} />
                        <Text style={styles.pinnedSectionLabel}>Pinned</Text>
                      </View>
                      <View style={styles.cardsStack}>{pinnedDreams.map(renderDreamItem)}</View>
                    </View>
                  )}

                  {groupedDreams.map((group) => (
                    <View key={group.dateTitle} style={styles.dateGroupBlock}>
                      <Text style={styles.dayLabelMono}>{group.dateTitle}</Text>
                      <View style={styles.cardsStack}>{group.items.map(renderDreamItem)}</View>
                    </View>
                  ))}
                </>
              )}
            </View>
          </ScrollView>
        </View>
        <View key="notes" collapsable={false} style={styles.page}>
          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            <View>
              <HeroImage hero={HERO.notes} />

              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeadingSerif}>Folders</Text>
                {folders.length > 3 && (
                  <Pressable
                    onPress={() => router.push('/notes/folders')}
                    accessibilityLabel="See all folders"
                  >
                    <Text style={styles.seeAllText}>See all ({folders.length})</Text>
                  </Pressable>
                )}
              </View>

              <View style={styles.folderGrid}>
                {displayFolders.map((folder) => {
                  const isSel =
                    selectedFolderFilter?.trim().toLowerCase() ===
                    folder.name.trim().toLowerCase();
                  return (
                    <FolderCard
                      key={folder.id}
                      folder={folder}
                      isSelected={isSel}
                      onPress={() => {
                        const norm = folder.name.trim().toLowerCase();
                        setSelectedFolderFilter((cur) =>
                          cur?.trim().toLowerCase() === norm ? null : folder.name
                        );
                      }}
                    />
                  );
                })}
                <NewFolderTile onPress={() => setNewFolderModalVisible(true)} />
              </View>

              <View style={styles.sectionHeaderRowSimple}>
                <Text style={styles.sectionHeadingSerif}>
                  {selectedFolderFilter ? `${selectedFolderFilter} Notes` : 'Recent Notes'}
                </Text>
                {selectedFolderFilter && (
                  <Pressable
                    onPress={() => setSelectedFolderFilter(null)}
                    style={styles.clearFilterChip}
                    accessibilityLabel="Clear folder filter"
                  >
                    <X size={12} color="#A89E96" />
                    <Text style={styles.clearFilterChipText}>Show all</Text>
                  </Pressable>
                )}
              </View>

              <View style={styles.cardsStack}>
                {pinnedNotes.length === 0 && unpinnedNotes.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyTitle}>
                      No notes in {selectedFolderFilter || 'this section'} yet
                    </Text>
                    <Text style={styles.emptySubtitle}>
                      Tap the + icon to write down an idea.
                    </Text>
                  </View>
                ) : (
                  <>
                    {pinnedNotes.length > 0 && (
                      <View style={styles.dateGroupBlock}>
                        <View style={styles.pinnedSectionHeader}>
                          <Pin size={12} color={Palette.warmApricot} strokeWidth={2.2} />
                          <Text style={styles.pinnedSectionLabel}>Pinned</Text>
                        </View>
                        <View style={styles.cardsStack}>{pinnedNotes.map(renderNoteItem)}</View>
                      </View>
                    )}

                    {unpinnedNotes.map(renderNoteItem)}
                  </>
                )}
              </View>
            </View>
          </ScrollView>
        </View>
      </AnimatedPagerView>

      <Pressable
        style={styles.floatingAddButton}
        onPress={handleFloatingAdd}
        accessibilityLabel="Create entry"
      >
        <Plus size={24} color="#0C0A09" strokeWidth={2.4} />
      </Pressable>

      <ThoughtDumpModal
        visible={dumpModalVisible}
        onClose={() => setDumpModalVisible(false)}
      />

      <JournalEditor
        visible={editorModalVisible}
        editorType={editorType}
        initialData={editingItem}
        items={editorItems}
        folders={folders}
        onClose={() => {
          setEditorModalVisible(false);
          setEditingItem(null);
        }}
        onSave={handleSaveFromEditor}
        onDelete={handleDeleteItem}
        onOpenDump={() => setDumpModalVisible(true)}
        onSendSelectionToDump={(text) => {
          addDumpItem(text);
          showToast('Sent to Thought Dump');
        }}
      />

      {Boolean(toastMessage) && (
        <View style={styles.toastContainer} pointerEvents="none">
          <Check size={14} color="#FAF5EE" strokeWidth={2.5} />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      {Boolean(undoItem) && (
        <View style={styles.undoToastContainer}>
          <Text style={styles.undoToastText}>{undoItem?.message}</Text>
          <Pressable onPress={handleExecuteUndo} style={styles.undoButton}>
            <Text style={styles.undoButtonText}>Undo</Text>
          </Pressable>
        </View>
      )}

      <CreateFolderModal
        visible={newFolderModalVisible}
        onClose={() => setNewFolderModalVisible(false)}
        onCreate={(name) => {
          const created = addFolder(name);
          if (created) setSelectedFolderFilter(created.name);
        }}
      />

      <Modal
        visible={actionTarget !== null}
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        animationType="fade"
        onRequestClose={() => setActionTarget(null)}
      >
        <Pressable
          style={[
            styles.actionOverlay,
            { paddingBottom: Math.max(insets.bottom, 16) + 12 }
          ]}
          onPress={() => setActionTarget(null)}
        >
          <Pressable style={styles.actionSheet} onPress={() => { }}>
            <Text style={styles.actionSheetTitle} numberOfLines={1}>
              {actionTarget
                ? deriveEntryDisplay(
                  actionTarget.item.title,
                  actionTarget.item.preview,
                  actionTarget.item.createdAt
                ).title
                : ''}
            </Text>

            <Pressable
              style={styles.actionRow}
              onPress={() => {
                if (!actionTarget) return;
                togglePinTarget(actionTarget.type, actionTarget.item.id);
                setActionTarget(null);
              }}
            >
              {actionTarget?.item?.pinned
                ? <PinOff size={16} color={Palette.warmApricot} />
                : <Pin size={16} color={Palette.warmApricot} />}
              <Text style={styles.actionRowText}>
                {actionTarget?.item?.pinned ? 'Unpin' : 'Pin to top'}
              </Text>
            </Pressable>

            {actionTarget?.type === 'note' && (
              <>
                <Pressable
                  style={styles.actionRow}
                  onPress={() => setShowMoveFolders((prev) => !prev)}
                >
                  <FolderInput size={16} color="#C7B9AB" />
                  <Text style={styles.actionRowText}>Move to folder</Text>
                </Pressable>

                {showMoveFolders && (
                  <View style={styles.moveFoldersWrap}>
                    {folders.map((f) => {
                      const active = (actionTarget.item.folder || '').trim().toLowerCase() === f.name.trim().toLowerCase();
                      return (
                        <Pressable
                          key={f.id}
                          style={[styles.moveFolderChip, active && styles.moveFolderChipActive]}
                          onPress={() => {
                            moveNoteToFolder(actionTarget.item.id, f.name);
                            setActionTarget(null);
                          }}
                        >
                          <FolderIconBadge iconName={f.icon} size={13} color={active ? Palette.warmApricot : '#A89E96'} />
                          <Text style={[styles.moveFolderText, active && { color: Palette.warmApricot }]}>
                            {f.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </>
            )}

            {actionTarget?.type === 'note' &&
              (actionTarget.item.folder || '').trim().toLowerCase() === 'quick notes' && (
                <View style={styles.quickConvertWrap}>
                  <Text style={styles.quickConvertLabel}>MOVE TO</Text>
                  <View style={styles.moveFoldersWrap}>
                    {([['todo', 'To-do'], ['entry', 'Journal'], ['dream', 'Dream']] as const).map(
                      ([key, name]) => (
                        <Pressable
                          key={key}
                          style={styles.moveFolderChip}
                          onPress={() => {
                            convertQuickNote(actionTarget.item, key);
                            setActionTarget(null);
                          }}
                        >
                          <Text style={styles.moveFolderText}>{name}</Text>
                        </Pressable>
                      )
                    )}
                  </View>
                </View>
              )}

            <Pressable
              style={styles.actionRow}
              onPress={() => setShowInfoDetails((prev) => !prev)}
            >
              <Info size={16} color="#C7B9AB" />
              <Text style={styles.actionRowText}>Info</Text>
            </Pressable>

            {showInfoDetails && actionTarget && (
              <View style={styles.infoDetailsCard}>
                <View style={styles.infoDetailRow}>
                  <Text style={styles.infoDetailLabel}>Created</Text>
                  <Text style={styles.infoDetailValue}>
                    {formatFullDateTime(actionTarget.item.createdAt)}
                  </Text>
                </View>
                <View style={styles.infoDetailRow}>
                  <Text style={styles.infoDetailLabel}>Modified</Text>
                  <Text style={styles.infoDetailValue}>
                    {formatFullDateTime(actionTarget.item.updatedAt || actionTarget.item.createdAt)}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.actionDivider} />

            <Pressable
              style={styles.actionRow}
              onPress={() => {
                if (!actionTarget) return;
                deleteByType(actionTarget.type, actionTarget.item.id);
                setActionTarget(null);
              }}
            >
              <Trash2 size={16} color="#E06D5E" />
              <Text style={[styles.actionRowText, { color: '#E06D5E' }]}>Delete</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={searchModalVisible}
        animationType="fade"
        transparent={true}
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => {
          setSearchModalVisible(false);
          setSearchQuery('');
        }}
      >
        <View style={styles.fullModalOverlay}>
          <View
            style={[
              styles.searchModalSheet,
              {
                paddingTop: Math.max(insets.top + 12, 20),
                paddingBottom: Math.max(insets.bottom + 12, 20)
              }
            ]}
          >
            <View style={styles.searchHeaderBar}>
              <View style={styles.searchPill}>
                <Search size={17} color="#A89E96" />
                <TextInput
                  style={styles.searchModalInput}
                  placeholder="Search your pages..."
                  placeholderTextColor={Palette.obsidianTextSubtle}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  onSubmitEditing={() => recordRecentSearch(searchQuery)}
                  returnKeyType="search"
                  autoFocus
                />
                {searchQuery.length > 0 && (
                  <Pressable onPress={() => setSearchQuery('')} hitSlop={8} accessibilityLabel="Clear search">
                    <X size={16} color="#968C83" />
                  </Pressable>
                )}
              </View>
              <Pressable
                onPress={() => {
                  setSearchModalVisible(false);
                  setSearchQuery('');
                }}
                style={styles.searchCloseBtn}
                hitSlop={8}
                accessibilityLabel="Close search"
              >
                <X size={18} color="#E6DDD3" />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.searchFiltersScroll}
              contentContainerStyle={styles.searchFilters}
            >
              {([
                ['all', 'All'],
                ['pinned', 'Pinned'],
                ['entries', 'Journal'],
                ['dreams', 'Dreams'],
                ['notes', 'Notes'],
                ['dumps', 'Thought Dump']
              ] as const).map(([key, label]) => (
                <Pressable
                  key={key}
                  onPress={() => setSearchCategory(key)}
                  style={[styles.searchFilterChip, searchCategory === key && styles.searchFilterChipActive]}
                >
                  <Text style={[styles.searchFilterText, searchCategory === key && styles.searchFilterTextActive]}>
                    {label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <ScrollView style={styles.searchResultsScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {searchQuery.trim().length === 0 && searchCategory !== 'pinned' ? (
                <View>
                  {recentSearches.length > 0 ? (
                    <>
                      <Text style={styles.searchCategoryHeader}>Recent searches</Text>
                      {recentSearches.map((recentTerm) => (
                        <Pressable
                          key={recentTerm}
                          style={styles.recentSearchRow}
                          onPress={() => setSearchQuery(recentTerm)}
                        >
                          <Text style={styles.recentSearchText}>{recentTerm}</Text>
                          <ArrowUpRight size={15} color="#968C83" />
                        </Pressable>
                      ))}
                    </>
                  ) : (
                    <View style={styles.searchEmptyState}>
                      <Text style={styles.searchEmptyTitle}>Find a moment</Text>
                      <Text style={styles.searchEmptyText}>
                        Search across journal entries, dreams, notes and thoughts.
                      </Text>
                    </View>
                  )}
                </View>
              ) : (
                <View>
                  {[
                    { key: 'entries', label: 'Journal Entries', items: filteredEntries, seg: 'daily' as const, page: 0, type: 'entry' as const },
                    { key: 'dreams', label: 'Dreams', items: filteredDreams, seg: 'dream' as const, page: 1, type: 'dream' as const },
                    { key: 'notes', label: 'Notes', items: filteredNotes, seg: 'notes' as const, page: 2, type: 'note' as const },
                  ].map(({ key, label, items, seg, page, type }) =>
                    (searchCategory === 'all' || searchCategory === 'pinned' || searchCategory === key) && items.length > 0 ? (
                      <View key={key}>
                        <Text style={styles.searchCategoryHeader}>{label} ({items.length})</Text>
                        {items.map((item) => {
                          const display = deriveEntryDisplay(item.title, item.preview, item.createdAt);
                          return (
                            <Pressable
                              key={item.id}
                              style={styles.searchResultRow}
                              onPress={() => {
                                if (searchQuery.trim()) recordRecentSearch(searchQuery);
                                setSearchModalVisible(false);
                                setActiveSegment(seg);
                                pager.goTo(page);
                                setEditorType(type);
                                setEditingItem(item);
                                setEditorModalVisible(true);
                              }}
                            >
                              <SearchMatch value={display.title} query={searchQuery} style={styles.searchResultTitle} numberOfLines={1} />
                              {Boolean(display.preview) && (
                                <SearchMatch
                                  value={display.preview}
                                  query={searchQuery}
                                  style={styles.searchResultDesc}
                                  numberOfLines={1}
                                />
                              )}
                            </Pressable>
                          );
                        })}
                      </View>
                    ) : null
                  )}

                  {(searchCategory === 'all' || searchCategory === 'dumps') && filteredDumps.length > 0 && (
                    <>
                      <Text style={styles.searchCategoryHeader}>Thought Dump ({filteredDumps.length})</Text>
                      {filteredDumps.map((dm) => (
                        <Pressable
                          key={dm.id}
                          style={styles.searchResultRow}
                          onPress={() => {
                            if (searchQuery.trim()) recordRecentSearch(searchQuery);
                            setSearchModalVisible(false);
                            setDumpModalVisible(true);
                          }}
                        >
                          <SearchMatch value={dm.text} query={searchQuery} style={styles.searchResultDesc} numberOfLines={2} />
                        </Pressable>
                      ))}
                    </>
                  )}

                  {((searchCategory === 'all' &&
                    filteredEntries.length + filteredDreams.length + filteredNotes.length + filteredDumps.length === 0) ||
                    (searchCategory === 'pinned' && filteredEntries.length + filteredDreams.length + filteredNotes.length === 0) ||
                    (searchCategory === 'entries' && filteredEntries.length === 0) ||
                    (searchCategory === 'dreams' && filteredDreams.length === 0) ||
                    (searchCategory === 'notes' && filteredNotes.length === 0) ||
                    (searchCategory === 'dumps' && filteredDumps.length === 0)) && (
                      <View style={styles.searchEmptyState}>
                        <Text style={styles.searchEmptyTitle}>
                          {searchCategory === 'pinned' && !q ? 'Nothing pinned yet' : 'No matches found'}
                        </Text>
                        <Text style={styles.searchEmptyText}>
                          {searchCategory === 'pinned' && !q
                            ? 'Hold any card or tap Pin inside the editor.'
                            : 'Try another word or choose a different category.'}
                        </Text>
                      </View>
                    )}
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
  mainScreenWrapper: { flex: 1 },
  container: { flex: 1 },
  headerWrap: { paddingHorizontal: Spacing.base },
  page: { flex: 1 },
  contentContainer: { paddingHorizontal: Spacing.base, paddingTop: 14, paddingBottom: Spacing.huge + 40 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 38, marginBottom: 14 },
  headerTitle: { ...font('serif', '600'), fontSize: 26, lineHeight: 32, letterSpacing: -0.3, color: '#FAF5EE' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerActionButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentTabBar: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  segmentTabText: { ...font('sans', '500'), fontSize: 14.5 },
  heroFrame: { alignSelf: 'center', aspectRatio: 1536 / 600, overflow: 'hidden', marginBottom: 14 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionHeaderRowSimple: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, marginBottom: 12 },
  sectionHeadingSerif: { ...font('serif', '600'), fontSize: 18, color: '#FAF5EE' },
  seeAllText: { ...font('sans', '400'), fontSize: 13, color: Palette.warmApricot },
  clearFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  clearFilterChipText: { ...font('sans', '400'), fontSize: 12, color: '#A89E96' },
  dateGroupBlock: { marginBottom: 18 },
  pinnedSectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 },
  pinnedSectionLabel: { ...font('sans', '600'), fontSize: 12, color: Palette.warmApricot },
  dayLabelMono: { ...font('serif', '500'), fontSize: 14, color: '#CFC4B8', marginBottom: 10 },
  cardsStack: { gap: 12 },
  journalCardSurface: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    minHeight: 60,
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 13,
  },
  cardContentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardLeftEmblem: { width: 28, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  cardTextCol: { flex: 1, gap: 3 },
  cardTitleSerif: { ...font('serif', '600'), fontSize: 15, lineHeight: 19, color: '#FAF5EE' },
  cardRightMetaText: { ...font('sans', '500'), fontSize: 11.5, color: '#8C8279', marginLeft: 12, maxWidth: 148, flexShrink: 0 },
  cardBodyPreview: { ...font('sans', '400'), fontSize: 12.5, lineHeight: 16, color: '#857C74' },
  cardBodyPreviewSerif: { ...font('serif', '400'), fontSize: 12.5, lineHeight: 16, color: '#857C74' },
  cardBodyPreviewPlaceholder: { ...font('sans', '400'), fontSize: 12.5, lineHeight: 16, color: '#5F5750' },
  cardPhotoThumbnail: { width: 38, height: 38, borderRadius: 7, marginLeft: 10 },
  folderGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 22,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 20,
  },
  emptyTitle: { ...font('serif', '500'), fontSize: 16, color: '#FAF5EE', marginBottom: 6, textAlign: 'center' },
  emptySubtitle: { ...font('sans', '400'), fontSize: 13, color: '#A89E96', textAlign: 'center', lineHeight: 19 },
  floatingAddButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Palette.warmApricot,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 10,
  },
  toastContainer: {
    position: 'absolute',
    bottom: 96,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1924',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    gap: 8,
    zIndex: 99,
  },
  toastText: { ...font('sans', '400'), fontSize: 13, color: '#FAF5EE' },
  undoToastContainer: {
    position: 'absolute',
    bottom: 96,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1924',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    gap: 12,
    zIndex: 99,
  },
  undoToastText: { ...font('sans', '400'), fontSize: 13, color: '#FAF5EE' },
  undoButton: { backgroundColor: Palette.warmApricot, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  undoButtonText: { ...font('sans', '600'), fontSize: 12, color: '#0C0A09' },
  fullModalOverlay: { flex: 1, backgroundColor: '#0C0A09', justifyContent: 'flex-start' },
  searchModalSheet: { flex: 1, backgroundColor: '#0C0A09', paddingHorizontal: 18 },
  searchHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#171310',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)',
  },
  searchModalInput: { flex: 1, ...font('sans', '400'), fontSize: 14.5, color: '#FAF5EE', paddingVertical: 0 },
  searchCloseBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#171310',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  searchFiltersScroll: { flexGrow: 0 },
  searchFilters: { gap: 8, paddingTop: 14, paddingBottom: 6 },
  searchFilterChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: '#302720', backgroundColor: '#171310' },
  searchFilterChipActive: { borderColor: '#D4A373', backgroundColor: 'rgba(212,163,115,0.13)' },
  searchFilterText: { ...font('sans', '500'), fontSize: 12, color: '#A89E96' },
  searchFilterTextActive: { color: '#E1B486' },
  searchResultsScroll: { flex: 1, marginTop: 12 },
  recentSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  recentSearchText: { ...font('sans', '400'), fontSize: 14, color: '#D6CBC0' },
  searchEmptyState: { alignItems: 'center', paddingHorizontal: 26, paddingVertical: 58 },
  searchEmptyTitle: { ...font('serif', '600'), fontSize: 21, color: '#F5EEE5', marginBottom: 8 },
  searchEmptyText: { ...font('sans', '400'), fontSize: 13, lineHeight: 20, color: '#A89E96', textAlign: 'center' },
  searchCategoryHeader: {
    ...font('sans', '600'),
    fontSize: 12,
    color: '#8F857C',
    marginTop: 12,
    marginBottom: 6,
  },
  searchResultRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  searchResultTitle: { ...font('serif', '500'), fontSize: 14, color: '#FAF5EE', marginBottom: 2 },
  searchResultDesc: { ...font('sans', '400'), fontSize: 12.5, color: Palette.obsidianTextSubtle },
  actionOverlay: { flex: 1, backgroundColor: 'rgba(6,5,4,0.72)', justifyContent: 'flex-end', padding: 16 },
  actionSheet: {
    backgroundColor: '#16120F',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  actionSheetTitle: { ...font('serif', '600'), fontSize: 16, color: '#FAF5EE', paddingHorizontal: 6, paddingBottom: 10 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 6 },
  actionRowText: { ...font('sans', '500'), fontSize: 14.5, color: '#EAE2D7' },
  actionDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.07)', marginVertical: 4 },
  moveFoldersWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 6, paddingBottom: 10 },
  quickConvertWrap: { paddingTop: 2 },
  quickConvertLabel: {
    ...font('sans', '600'),
    fontSize: 10.5,
    letterSpacing: 0.9,
    color: '#8F857C',
    paddingHorizontal: 6,
    marginBottom: 8
  },
  moveFolderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  moveFolderChipActive: { borderColor: Palette.warmApricot, backgroundColor: 'rgba(212,163,115,0.14)' },
  moveFolderText: { ...font('sans', '500'), fontSize: 12.5, color: '#D6CBC0' },
  infoDetailsCard: {
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 6,
    marginBottom: 8,
    gap: 8,
  },
  infoDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  infoDetailLabel: { ...font('sans', '500'), fontSize: 12.5, color: '#8F857C' },
  infoDetailValue: { ...font('sans', '500'), fontSize: 12.5, color: '#EAE2D7' },
});
