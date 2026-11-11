import React, { useState } from 'react';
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
  Trash2
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { Spacing, font } from '@/constants/Theme';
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
}

interface DreamEntry {
  id: string;
  title: string;
  preview: string;
  dateTag: string;
  theme: 'lucid' | 'happy' | 'nightmare' | 'recurring' | 'memories' | 'surreal';
  moodColor?: string;
}

interface NoteItem {
  id: string;
  folder?: string;
  title: string;
  preview: string;
  dateTag: string;
  categoryColor: string;
  isWritingType?: boolean;
}

interface DumpItem {
  id: string;
  text: string;
  time: string;
  dayTag: string;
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

  const [editorType, setEditorType] = useState<'entry' | 'dream' | 'note'>('entry');
  const [editorTitle, setEditorTitle] = useState('');
  const [editorBody, setEditorBody] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);

  const handleFloatingAdd = () => {
    setEditorTitle('');
    setEditorBody('');
    if (activeSegment === 'daily') {
      setEditorType('entry');
    } else if (activeSegment === 'dream') {
      setEditorType('dream');
    } else {
      setEditorType('note');
    }
    setEditorModalVisible(true);
  };

  const prompts = [
    'What was one quiet moment from today that felt gentle?',
    'What made you pause and take a deeper breath today?',
    'What is one thought you would like to leave behind tonight?',
    'What did your body need most in this moment?'
  ];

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
      moodColor: Palette.moodGrateful
    }
  ]);

  const [dreamEntries, setDreamEntries] = useState<DreamEntry[]>([
    {
      id: 'd1',
      title: 'The Endless Library',
      preview: 'Towering shelves of dark polished wood reaching into mist. Every book I opened had blank pages that slowly filled with calligraphy as I read them.',
      dateTag: 'SEP 15 · 2:20 AM',
      theme: 'surreal',
      moodColor: Palette.moodTired
    },
    {
      id: 'd2',
      title: 'Floating above the old coastline',
      preview: 'Warm breeze beneath my arms. I looked down and saw turquoise water and houses with clay roofs from childhood summers.',
      dateTag: 'SEP 10 · 6:45 AM',
      theme: 'happy',
      moodColor: Palette.moodGrateful
    },
    {
      id: 'd3',
      title: 'Running through a city of doors',
      preview: 'Every doorway led to another corridor filled with clocks ticking at slightly different rhythms. Kept searching for the exit to the garden.',
      dateTag: 'SEP 4 · 4:10 AM',
      theme: 'recurring',
      moodColor: Palette.moodAnxious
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
      isWritingType: true
    }
  ]);

  const [dumpItems, setDumpItems] = useState<DumpItem[]>([
    {
      id: 'dump1',
      text: 'My mind has been replaying that meeting all afternoon. Need to remember it was just twenty minutes of a very long year.',
      time: '4:15 PM',
      dayTag: 'TODAY'
    },
    {
      id: 'dump2',
      text: 'Heavy chest feeling today. Not sure why, just acknowledging that it is there and letting it exist without forcing a solution.',
      time: '10:30 AM',
      dayTag: 'TODAY'
    },
    {
      id: 'dump3',
      text: 'Need to stop checking notifications before bed. Sleep has been fractured.',
      time: '11:45 PM',
      dayTag: 'YESTERDAY'
    }
  ]);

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

  const handleSaveEditor = () => {
    if (!editorTitle.trim() && !editorBody.trim()) {
      setEditorModalVisible(false);
      return;
    }
    const finalTitle = editorTitle.trim() || 'Untitled Reflection';
    const finalBody = editorBody.trim() || prompts[promptIndex];

    if (editorType === 'entry') {
      const newEntry: JournalEntry = {
        id: `entry_${Date.now()}`,
        title: finalTitle,
        preview: finalBody,
        time: 'Just now',
        dateTag: 'TODAY, NOV 9',
        moodColor: Palette.moodJoyful
      };
      setJournalEntries([newEntry, ...journalEntries]);
    } else if (editorType === 'dream') {
      const newDream: DreamEntry = {
        id: `dream_${Date.now()}`,
        title: finalTitle,
        preview: finalBody,
        dateTag: 'NOV 9 · 7:00 AM',
        theme: 'lucid',
        moodColor: Palette.moodGrateful
      };
      setDreamEntries([newDream, ...dreamEntries]);
    } else {
      const newNote: NoteItem = {
        id: `note_${Date.now()}`,
        folder: 'IDEAS',
        title: finalTitle,
        preview: finalBody,
        dateTag: 'TODAY',
        categoryColor: Palette.moodCalm
      };
      setNotes([newNote, ...notes]);
    }

    setEditorTitle('');
    setEditorBody('');
    setEditorModalVisible(false);
  };

  const renderThemeIcon = (theme: DreamEntry['theme']) => {
    switch (theme) {
      case 'lucid':
        return <Eye size={16} color="#A89E96" strokeWidth={1.5} />;
      case 'happy':
        return <Flower2 size={16} color="#A89E96" strokeWidth={1.5} />;
      case 'nightmare':
        return <CloudMoon size={16} color="#A89E96" strokeWidth={1.5} />;
      case 'recurring':
        return <RotateCcw size={16} color="#A89E96" strokeWidth={1.5} />;
      case 'memories':
        return <Camera size={16} color="#A89E96" strokeWidth={1.5} />;
      case 'surreal':
        return <DoorOpen size={16} color="#A89E96" strokeWidth={1.5} />;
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
                    setEditorType('entry');
                    setEditorTitle(entry.title);
                    setEditorBody(entry.preview);
                    setEditorModalVisible(true);
                  }}
                >
                  <Text style={styles.cardTitleSerif} numberOfLines={1}>{entry.title}</Text>
                  <Text style={styles.cardBodyPreview} numberOfLines={1} ellipsizeMode="tail">
                    {entry.preview}
                  </Text>
                  <Text style={styles.cardTimestampMono}>{entry.time}</Text>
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
                    setEditorType('dream');
                    setEditorTitle(dream.title);
                    setEditorBody(dream.preview);
                    setEditorModalVisible(true);
                  }}
                >
                  <View style={styles.dreamCardTitleRow}>
                    <Text style={[styles.cardTitleSerif, { flex: 1 }]} numberOfLines={1}>{dream.title}</Text>
                    <View style={styles.dreamThemeIconSlot}>
                      {renderThemeIcon(dream.theme)}
                    </View>
                  </View>
                  <Text style={styles.cardBodyPreview} numberOfLines={1} ellipsizeMode="tail">
                    {dream.preview}
                  </Text>
                  <Text style={styles.cardTimestampMono}>{dream.dateTag}</Text>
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
                    setEditorType('note');
                    setEditorTitle(note.title);
                    setEditorBody(note.preview);
                    setEditorModalVisible(true);
                  }}
                >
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
                  <Text
                    style={note.isWritingType ? styles.cardBodyPreviewSerif : styles.cardBodyPreview}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {note.preview}
                  </Text>
                  <Text style={styles.cardTimestampMono}>
                    {note.folder ? `${note.folder} · ${note.dateTag}` : note.dateTag}
                  </Text>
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
          <View style={styles.editorSheetContainer}>
            <View style={styles.editorHeaderRow}>
              <Pressable onPress={() => setEditorModalVisible(false)} style={styles.editorCancelButton}>
                <Text style={styles.editorCancelText}>Cancel</Text>
              </Pressable>

              <Text style={styles.editorModalTitle}>
                {editorType === 'entry' ? 'Daily Entry' : editorType === 'dream' ? 'Dream Record' : 'Note'}
              </Text>

              <Pressable onPress={handleSaveEditor} style={styles.editorSaveButton}>
                <Text style={styles.editorSaveText}>Save</Text>
              </Pressable>
            </View>

            {editorType === 'entry' && (
              <View style={styles.promptHelperRow}>
                <Text style={styles.promptHelperText}>
                  "{prompts[promptIndex]}"
                </Text>
                <Pressable
                  onPress={() => setPromptIndex((promptIndex + 1) % prompts.length)}
                  style={styles.anotherPromptButton}
                >
                  <Text style={styles.anotherPromptText}>Another question</Text>
                </Pressable>
              </View>
            )}

            <TextInput
              style={styles.editorTitleInput}
              placeholder="Title (optional)"
              placeholderTextColor="#736B63"
              value={editorTitle}
              onChangeText={setEditorTitle}
            />

            <TextInput
              style={styles.editorBodyInput}
              placeholder="Start writing freely..."
              placeholderTextColor="#736B63"
              multiline
              autoFocus
              value={editorBody}
              onChangeText={setEditorBody}
              textAlignVertical="top"
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>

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
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 16,
    marginTop: 4,
  },
  segmentTabItem: {
    paddingVertical: 10,
    marginRight: 24,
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
  cardBodyPreview: {
    ...font('sans'),
    fontSize: 12.5,
    lineHeight: 17,
    color: '#C8BEB5',
    marginBottom: 4,
    maxWidth: '68%',
  },
  cardBodyPreviewSerif: {
    ...font('serif'),
    fontSize: 12.5,
    lineHeight: 17,
    color: '#C8BEB5',
    marginBottom: 4,
    maxWidth: '68%',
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
    backgroundColor: '#FAF5EE',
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
    height: '92%',
    backgroundColor: Palette.obsidianBg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 20,
  },
  editorHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  editorCancelButton: {
    padding: 6,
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
  promptHelperRow: {
    backgroundColor: '#19130F',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.18)',
    padding: 12,
    marginBottom: 16,
  },
  promptHelperText: {
    ...font('serif', '400'),
    fontSize: 13.5,
    lineHeight: 18,
    fontStyle: 'italic',
    color: Palette.warmApricot,
    marginBottom: 6,
  },
  anotherPromptButton: {
    alignSelf: 'flex-start',
  },
  anotherPromptText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: '#A89E96',
    textDecorationLine: 'underline',
  },
  editorTitleInput: {
    ...font('serif', '600'),
    fontSize: 20,
    color: '#FAF5EE',
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    paddingBottom: 8,
  },
  editorBodyInput: {
    ...font('sans', '400'),
    fontSize: 15,
    lineHeight: 22,
    color: '#FAF5EE',
    flex: 1,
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