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
import {
  Search,
  Plus,
  X,
  Check,
  Eye,
  Flower2,
  CloudMoon,
  RotateCcw,
  Camera,
  DoorOpen,
  ArrowUpRight
} from 'lucide-react-native';
import Svg, { Path, Circle } from 'react-native-svg';

import { Palette } from '@/constants/Colors';
import { font, FontFamily, Radius, Spacing } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';
import { useMoodStore, moodConfig } from '@/constants/MoodStore';
import {
  useJournalStore,
  JournalEntry,
  DreamEntry,
  formatEntryTime,
  groupEntriesByDate
} from '@/constants/JournalStore';
import { useFolders } from '@/constants/FoldersStore';
import {
  FolderCard,
  NewFolderTile,
  CreateFolderModal,
  renderNoteFolderIcon
} from '@/components/FolderCard';
import { JournalEditor, JournalEditorSaveData } from '@/components/journal/JournalEditor';
import { ThoughtDumpModal } from '@/components/journal/ThoughtDumpModal';
import { AnimatedPagerView, PagerTabBar, usePagerNav } from '@/components/navigation/PagerTabs';
import { stripBlockPrefixes, EditorBlock } from '@/components/richText';
import { formatRelativeDayTag } from '@/utils/date';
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
  photos?: (number | string)[];
  fontFamily?: FontFamily;
  fontSize?: number;
  dumpSnippets?: string[];
  formats?: any[];
  blocks?: EditorBlock[];
}

function SearchMatch({
  value,
  query,
  style,
  numberOfLines
}: {
  value: string;
  query: string;
  style: any;
  numberOfLines?: number;
}) {
  const term = query.trim();
  if (!term) {
    return (
      <Text style={style} numberOfLines={numberOfLines} ellipsizeMode="tail">
        {value}
      </Text>
    );
  }
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = value.split(new RegExp(`(${escaped})`, 'ig'));
  return (
    <Text style={style} numberOfLines={numberOfLines} ellipsizeMode="tail">
      {parts.map((part, index) =>
        part.toLowerCase() === term.toLowerCase() ? (
          <Text key={index} style={styles.searchMatch}>
            {part}
          </Text>
        ) : (
          part
        )
      )}
    </Text>
  );
}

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
  const { todayMood } = useMoodStore();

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

  const [dumpModalVisible, setDumpModalVisible] = useState(false);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [editorModalVisible, setEditorModalVisible] = useState(false);
  const [newFolderModalVisible, setNewFolderModalVisible] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState<'all' | 'entries' | 'dreams' | 'notes' | 'dumps'>('all');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [editorType, setEditorType] = useState<'entry' | 'dream' | 'note'>('entry');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  const handleSaveFromEditor = (data: JournalEditorSaveData) => {
    const isEditing = Boolean(data.id);
    const nowIso = new Date().toISOString();

    if (editorType === 'entry') {
      if (isEditing) {
        setJournalEntries((prev) =>
          prev.map((e) =>
            e.id === data.id
              ? {
                ...e,
                title: data.title,
                preview: data.body,
                mood: data.mood,
                moodColor: data.moodColor,
                fontFamily: data.fontFamily,
                fontSize: data.fontSize,
                photos: data.photos,
                dumpSnippets: data.dumpSnippets,
                formats: data.formats,
                blocks: data.blocks
              }
              : e
          )
        );
        showToast('Entry updated');
      } else {
        const newEntry: JournalEntry = {
          id: `entry_${Date.now()}`,
          title: data.title,
          preview: data.body,
          createdAt: nowIso,
          mood: data.mood,
          moodColor: data.moodColor,
          fontFamily: data.fontFamily,
          fontSize: data.fontSize,
          photos: data.photos,
          dumpSnippets: data.dumpSnippets,
          formats: data.formats,
          blocks: data.blocks
        };
        setJournalEntries((prev) => [newEntry, ...prev]);
        showToast('Entry saved');
      }
    } else if (editorType === 'dream') {
      if (isEditing) {
        setDreamEntries((prev) =>
          prev.map((d) =>
            d.id === data.id
              ? {
                ...d,
                title: data.title,
                preview: data.body,
                theme: data.dreamTheme || d.theme,
                mood: data.mood,
                moodColor: data.moodColor || d.moodColor,
                fontFamily: data.fontFamily,
                fontSize: data.fontSize,
                photos: data.photos,
                dumpSnippets: data.dumpSnippets,
                formats: data.formats,
                blocks: data.blocks
              }
              : d
          )
        );
        showToast('Dream updated');
      } else {
        const newDream: DreamEntry = {
          id: `dream_${Date.now()}`,
          title: data.title,
          preview: data.body,
          createdAt: nowIso,
          theme: data.dreamTheme || 'lucid',
          mood: data.mood,
          moodColor: data.moodColor || Palette.moodGrateful,
          fontFamily: data.fontFamily,
          fontSize: data.fontSize,
          photos: data.photos,
          dumpSnippets: data.dumpSnippets,
          formats: data.formats,
          blocks: data.blocks
        };
        setDreamEntries((prev) => [newDream, ...prev]);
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
                title: data.title,
                preview: data.body,
                folder: data.folder,
                isWritingType: isWriting,
                categoryColor: data.moodColor || n.categoryColor,
                fontFamily: data.fontFamily,
                fontSize: data.fontSize,
                photos: data.photos,
                dumpSnippets: data.dumpSnippets,
                formats: data.formats,
                blocks: data.blocks
              }
              : n
          )
        );
        showToast('Note updated');
      } else {
        const nowIso = new Date().toISOString();
        const newNote: NoteItem = {
          id: `note_${Date.now()}`,
          folder: data.folder || folders[0]?.name || 'Ideas',
          title: data.title,
          preview: data.body,
          dateTag: formatRelativeDayTag(nowIso),
          createdAt: nowIso,
          categoryColor: data.moodColor || Palette.moodCalm,
          isWritingType: isWriting,
          fontFamily: data.fontFamily,
          fontSize: data.fontSize,
          photos: data.photos,
          dumpSnippets: data.dumpSnippets,
          formats: data.formats,
          blocks: data.blocks
        };
        setNotes((prev) => [newNote, ...prev]);
        showToast('Note saved');
      }
    }

    setEditorModalVisible(false);
    setEditingItem(null);
  };

  const handleDeleteItem = (id: string) => {
    if (editorType === 'entry') {
      const target = journalEntries.find((e) => e.id === id);
      if (target) {
        setJournalEntries((prev) => prev.filter((e) => e.id !== id));
        triggerUndoToast('entry', target, 'Entry deleted');
      }
    } else if (editorType === 'dream') {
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

  const displayedJournalEntries = useMemo(() => {
    return showAllDaily ? journalEntries : journalEntries.slice(0, 20);
  }, [journalEntries, showAllDaily]);

  const groupedDaily = useMemo(() => {
    return groupEntriesByDate(displayedJournalEntries);
  }, [displayedJournalEntries]);

  const displayedDreamEntries = useMemo(() => {
    return showAllDreams ? dreamEntries : dreamEntries.slice(0, 20);
  }, [dreamEntries, showAllDreams]);

  const groupedDreams = useMemo(() => {
    return groupEntriesByDate(displayedDreamEntries);
  }, [displayedDreamEntries]);

  const displayedNotes = useMemo(() => {
    if (!selectedFolderFilter) return notes;
    return notes.filter(
      (n) => (n.folder || '').trim().toLowerCase() === selectedFolderFilter.trim().toLowerCase()
    );
  }, [notes, selectedFolderFilter]);

  const q = searchQuery.trim().toLowerCase();

  const filteredEntries = journalEntries.filter(
    (e) => e.title.toLowerCase().includes(q) || e.preview.toLowerCase().includes(q)
  );
  const filteredDreams = dreamEntries.filter(
    (d) => d.title.toLowerCase().includes(q) || d.preview.toLowerCase().includes(q)
  );
  const filteredNotes = notes.filter(
    (n) => n.title.toLowerCase().includes(q) || n.preview.toLowerCase().includes(q)
  );
  const filteredDumps = dumpItems.filter(
    (dm) => dm.text.toLowerCase().includes(q)
  );

  const renderEntryCard = ({
    keyId,
    borderColor,
    title,
    preview,
    dumpSnippets,
    photos,
    footerLabel,
    titleAccessory,
    serifPreview,
    onPress
  }: {
    keyId: string;
    borderColor?: string;
    title: string;
    preview?: string;
    dumpSnippets?: string[];
    photos?: (number | string)[];
    footerLabel: string;
    titleAccessory?: React.ReactNode;
    serifPreview?: boolean;
    onPress: () => void;
  }) => (
    <Pressable
      key={keyId}
      style={[
        styles.journalCardSurface,
        borderColor ? { borderLeftWidth: 3.5, borderLeftColor: borderColor } : null
      ]}
      onPress={onPress}
    >
      <View style={styles.cardContentRow}>
        <View style={styles.cardTextCol}>
          {titleAccessory ? (
            <View style={styles.cardTitleRow}>
              <Text style={[styles.cardTitleSerif, { flex: 1 }]} numberOfLines={1}>
                {title}
              </Text>
              <View style={styles.cardTitleIconSlot}>{titleAccessory}</View>
            </View>
          ) : (
            <Text style={styles.cardTitleSerif} numberOfLines={1}>
              {title}
            </Text>
          )}
          {(Boolean(preview) || Boolean(dumpSnippets && dumpSnippets.length > 0)) && (
            <View style={styles.cardPreviewRow}>
              {Boolean(preview) && (
                <Text
                  style={serifPreview ? styles.cardBodyPreviewSerif : styles.cardBodyPreview}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {stripBlockPrefixes(preview || '')}
                </Text>
              )}
              {Boolean(dumpSnippets && dumpSnippets.length > 0) && (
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
          )}
          <Text style={styles.cardTimestampMono}>{footerLabel}</Text>
        </View>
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

              {groupedDaily.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyTitle}>Your pages are waiting</Text>
                  <Text style={styles.emptySubtitle}>Tap the + icon to begin your first entry.</Text>
                </View>
              ) : (
                groupedDaily.map((group) => (
                  <View key={group.dateTitle} style={styles.dateGroupBlock}>
                    <Text style={styles.dayLabelMono}>{group.dateTitle}</Text>
                    <View style={styles.cardsStack}>
                      {group.items.map((entry) => {
                        const color = entry.mood ? moodConfig[entry.mood]?.color : (entry.moodColor || Palette.moodJoyful);
                        return renderEntryCard({
                          keyId: entry.id,
                          borderColor: color,
                          title: entry.title,
                          preview: entry.preview,
                          dumpSnippets: entry.dumpSnippets,
                          photos: entry.photos,
                          footerLabel: formatEntryTime(entry.createdAt),
                          onPress: () => {
                            setEditingItem(entry);
                            setEditorType('entry');
                            setEditorModalVisible(true);
                          }
                        });
                      })}
                    </View>
                  </View>
                ))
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

              {groupedDreams.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyTitle}>No dreams recorded yet</Text>
                  <Text style={styles.emptySubtitle}>Tap the + icon to capture night visions.</Text>
                </View>
              ) : (
                groupedDreams.map((group) => (
                  <View key={group.dateTitle} style={styles.dateGroupBlock}>
                    <Text style={styles.dayLabelMono}>{group.dateTitle}</Text>
                    <View style={styles.cardsStack}>
                      {group.items.map((dream) => {
                        const color = dream.mood ? moodConfig[dream.mood]?.color : (dream.moodColor || Palette.moodGrateful);
                        return renderEntryCard({
                          keyId: dream.id,
                          borderColor: color,
                          title: dream.title,
                          preview: dream.preview,
                          dumpSnippets: dream.dumpSnippets,
                          photos: dream.photos,
                          footerLabel: formatEntryTime(dream.createdAt) || '7:00 AM',
                          titleAccessory: renderThemeIcon(dream.theme),
                          onPress: () => {
                            setEditingItem(dream);
                            setEditorType('dream');
                            setEditorModalVisible(true);
                          }
                        });
                      })}
                    </View>
                  </View>
                ))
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
                {displayedNotes.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyTitle}>
                      No notes in {selectedFolderFilter || 'this section'} yet
                    </Text>
                    <Text style={styles.emptySubtitle}>
                      Tap the + icon to write down an idea.
                    </Text>
                  </View>
                ) : (
                  displayedNotes.map((note) =>
                    renderEntryCard({
                      keyId: note.id,
                      borderColor: note.categoryColor,
                      title: note.title,
                      preview: note.preview,
                      dumpSnippets: note.dumpSnippets,
                      photos: note.photos,
                      serifPreview: note.isWritingType,
                      titleAccessory: note.folder ? renderNoteFolderIcon(note.folder) : undefined,
                      footerLabel: note.folder
                        ? `${note.folder} · ${formatRelativeDayTag(note.createdAt, note.dateTag)}`
                        : formatRelativeDayTag(note.createdAt, note.dateTag),
                      onPress: () => {
                        setEditingItem(note);
                        setEditorType('note');
                        setEditorModalVisible(true);
                      }
                    })
                  )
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
        folders={folders}
        defaultMood={todayMood}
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
        visible={searchModalVisible}
        animationType="fade"
        transparent={true}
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
                paddingTop: Platform.OS === 'ios' ? Math.max(insets.top + 8, 16) : 14,
                paddingBottom: Math.max(insets.bottom + 12, 20)
              }
            ]}
          >
            <View style={styles.searchHeaderBar}>
              <Search size={19} color="#B7A99B" />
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
                  <X size={17} color="#A89E96" />
                </Pressable>
              )}
              <Pressable
                onPress={() => {
                  setSearchModalVisible(false);
                  setSearchQuery('');
                }}
                hitSlop={8}
                accessibilityLabel="Close search"
              >
                <X size={19} color="#FAF5EE" />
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
              {searchQuery.trim().length === 0 ? (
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
                    (searchCategory === 'all' || searchCategory === key) && items.length > 0 ? (
                      <View key={key}>
                        <Text style={styles.searchCategoryHeader}>{label} ({items.length})</Text>
                        {items.map((item) => (
                          <Pressable
                            key={item.id}
                            style={styles.searchResultRow}
                            onPress={() => {
                              recordRecentSearch(searchQuery);
                              setSearchModalVisible(false);
                              setActiveSegment(seg);
                              pager.goTo(page);
                              setEditorType(type);
                              setEditingItem(item);
                              setEditorModalVisible(true);
                            }}
                          >
                            <SearchMatch value={item.title} query={searchQuery} style={styles.searchResultTitle} numberOfLines={1} />
                            {Boolean(item.preview) && (
                              <SearchMatch
                                value={stripBlockPrefixes(item.preview)}
                                query={searchQuery}
                                style={styles.searchResultDesc}
                                numberOfLines={1}
                              />
                            )}
                          </Pressable>
                        ))}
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
                            recordRecentSearch(searchQuery);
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
                    (searchCategory === 'entries' && filteredEntries.length === 0) ||
                    (searchCategory === 'dreams' && filteredDreams.length === 0) ||
                    (searchCategory === 'notes' && filteredNotes.length === 0) ||
                    (searchCategory === 'dumps' && filteredDumps.length === 0)) && (
                      <View style={styles.searchEmptyState}>
                        <Text style={styles.searchEmptyTitle}>No matches found</Text>
                        <Text style={styles.searchEmptyText}>Try another word or choose a different category.</Text>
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
  dateGroupBlock: { marginBottom: 14 },
  dayLabelMono: { ...font('mono', '400'), fontSize: 11, letterSpacing: 1.2, color: '#A89E96', marginBottom: 9, textTransform: 'uppercase' },
  cardsStack: { gap: 7 },
  journalCardSurface: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    paddingVertical: 9,
    paddingHorizontal: 13,
  },
  cardContentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTextCol: { flex: 1, marginRight: 0, gap: 2.5 },
  cardTitleSerif: { ...font('serif', '600'), fontSize: 14.5, lineHeight: 19, color: '#FAF5EE', flex: 1 },
  cardPreviewRow: { flexDirection: 'row', alignItems: 'center' },
  cardBodyPreview: { ...font('sans', '400'), fontSize: 12.5, lineHeight: 17, color: '#A89E96', flex: 1 },
  cardBodyPreviewSerif: { ...font('serif', '400'), fontSize: 12.5, lineHeight: 17, color: '#A89E96', flex: 1 },
  cardDumpMarkerBadge: { marginLeft: 6, padding: 2 },
  cardTimestampMono: { ...font('mono', '400'), fontSize: 10.5, lineHeight: 14, letterSpacing: 0.3, color: '#8A7F75' },
  cardPhotoThumbnail: { width: 38, height: 38, borderRadius: 7, marginLeft: 10 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center' },
  cardTitleIconSlot: { marginLeft: 6 },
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
  searchModalSheet: { flex: 1, backgroundColor: '#0C0A09', paddingHorizontal: 22 },
  searchHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  searchModalInput: { flex: 1, ...font('sans', '400'), fontSize: 14.5, color: '#FAF5EE' },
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
    ...font('mono', '400'),
    fontSize: 11,
    letterSpacing: 1.0,
    color: '#A89E96',
    textTransform: 'uppercase',
    marginTop: 12,
    marginBottom: 6,
  },
  searchResultRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  searchResultTitle: { ...font('serif', '500'), fontSize: 14, color: '#FAF5EE', marginBottom: 2 },
  searchResultDesc: { ...font('sans', '400'), fontSize: 12.5, color: Palette.obsidianTextSubtle },
  searchMatch: { color: '#F1C18F', backgroundColor: 'rgba(212,163,115,0.16)' },
});
