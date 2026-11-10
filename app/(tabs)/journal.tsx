import React, { useState } from 'react';
import { 
  StyleSheet, 
  ScrollView, 
  View, 
  Text, 
  Pressable, 
  Image,
  TextInput,
  Modal,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path, Circle, Defs, RadialGradient, Stop, G, Ellipse } from 'react-native-svg';
import { 
  Search, 
  PenLine, 
  Plus, 
  X, 
  ChevronRight, 
  FolderPlus, 
  Lightbulb, 
  CheckSquare, 
  Feather, 
  BookMarked, 
  Quote, 
  Archive, 
  Eye, 
  Flower2, 
  RotateCcw, 
  Camera, 
  DoorOpen, 
  CloudMoon,
  Trash2,
  ArrowRight
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius } from '@/constants/Theme';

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
  folder: string;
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

export default function JournalScreen() {
  const router = useRouter();
  const [activeSegment, setActiveSegment] = useState<JournalSegment>('daily');
  const [showTooltip, setShowTooltip] = useState(true);

  const [quickAddVisible, setQuickAddVisible] = useState(false);
  const [dumpModalVisible, setDumpModalVisible] = useState(false);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [editorModalVisible, setEditorModalVisible] = useState(false);
  const [newFolderModalVisible, setNewFolderModalVisible] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [dumpInput, setDumpInput] = useState('');
  const [newFolderName, setNewFolderName] = useState('');

  const [editorType, setEditorType] = useState<'entry' | 'dream' | 'note'>('entry');
  const [editorTitle, setEditorTitle] = useState('');
  const [editorBody, setEditorBody] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);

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

  const [folders, setFolders] = useState([
    { id: 'f1', name: 'Ideas', count: 12, icon: 'ideas' },
    { id: 'f2', name: 'Plans', count: 5, icon: 'plans' },
    { id: 'f3', name: 'Poems', count: 8, icon: 'poems', isWritingType: true },
    { id: 'f4', name: 'Stories', count: 3, icon: 'stories', isWritingType: true },
    { id: 'f5', name: 'Favourite lines', count: 14, icon: 'lines', isWritingType: true },
    { id: 'f6', name: 'Misc', count: 7, icon: 'misc' }
  ]);

  const [notes, setNotes] = useState<NoteItem[]>([
    {
      id: 'n1',
      folder: 'IDEAS',
      title: 'Minimalist desk setup with natural light',
      preview: 'A solid walnut surface, single mechanical keyboard, warm brass lamp, and a small ceramic pot with jade plant.',
      dateTag: 'IDEAS · NOV 8',
      categoryColor: Palette.moodJoyful
    },
    {
      id: 'n2',
      folder: 'POEMS',
      title: 'Autumn dusk through rain',
      preview: 'The street lamps flicker on one by one,\ncasting amber rings across wet slate.\nWe walk slower now that winter is near.',
      dateTag: 'POEMS · NOV 6',
      categoryColor: Palette.moodLoved,
      isWritingType: true
    },
    {
      id: 'n3',
      folder: 'PLANS',
      title: 'Weekend garden overhaul',
      preview: 'Pruning overgrown sage bushes, replenishing potting soil in the terracotta containers, and setting up winter frost covers.',
      dateTag: 'PLANS · NOV 4',
      categoryColor: Palette.moodCalm
    },
    {
      id: 'n4',
      folder: 'FAVOURITE LINES',
      title: 'On solitude and patience',
      preview: '"Do not hurry: how could you ever be anywhere else than here?"',
      dateTag: 'FAVOURITE LINES · OCT 29',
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

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    const newF = {
      id: `f_${Date.now()}`,
      name: newFolderName.trim(),
      count: 0,
      icon: 'misc'
    };
    setFolders([...folders, newF]);
    setNewFolderName('');
    setNewFolderModalVisible(false);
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
        dateTag: 'IDEAS · TODAY',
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

  const renderFolderIcon = (iconName: string) => {
    switch (iconName) {
      case 'ideas':
        return <Lightbulb size={18} color="#FAF5EE" strokeWidth={1.6} />;
      case 'plans':
        return <CheckSquare size={18} color="#FAF5EE" strokeWidth={1.6} />;
      case 'poems':
        return <Feather size={18} color="#FAF5EE" strokeWidth={1.6} />;
      case 'stories':
        return <BookMarked size={18} color="#FAF5EE" strokeWidth={1.6} />;
      case 'lines':
        return <Quote size={18} color="#FAF5EE" strokeWidth={1.6} />;
      default:
        return <Archive size={18} color="#FAF5EE" strokeWidth={1.6} />;
    }
  };

  const getQuickAddOrder = () => {
    if (activeSegment === 'daily') {
      return [
        { label: 'Write New Entry', type: 'entry' as const },
        { label: 'Record Dream', type: 'dream' as const },
        { label: 'Write New Note', type: 'note' as const },
        { label: 'Add Folder', type: 'folder' as const },
        { label: 'Thought Dump', type: 'dump' as const }
      ];
    }
    if (activeSegment === 'dream') {
      return [
        { label: 'Record Dream', type: 'dream' as const },
        { label: 'Write New Entry', type: 'entry' as const },
        { label: 'Write New Note', type: 'note' as const },
        { label: 'Add Folder', type: 'folder' as const },
        { label: 'Thought Dump', type: 'dump' as const }
      ];
    }
    return [
      { label: 'Write New Note', type: 'note' as const },
      { label: 'Add Folder', type: 'folder' as const },
      { label: 'Write New Entry', type: 'entry' as const },
      { label: 'Record Dream', type: 'dream' as const },
      { label: 'Thought Dump', type: 'dump' as const }
    ];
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
        contentContainerStyle={styles.contentContainer}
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

        {showTooltip && (
          <View style={styles.tooltipBanner}>
            <View style={{ flex: 1 }}>
              <Text style={styles.tooltipTitle}>Thought Dump</Text>
              <Text style={styles.tooltipDesc}>
                A private unfiltered stream to write freely without titles, folders, or judgment.
              </Text>
            </View>
            <Pressable onPress={() => setShowTooltip(false)} style={styles.tooltipClose}>
              <X size={15} color="#A89E96" />
            </Pressable>
          </View>
        )}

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
            <View style={styles.dailyHeroSection}>
              <View style={styles.heroTextColumn}>
                <Text style={styles.dailyHeroHeadline}>
                  A safe place for your thoughts
                </Text>
                <Pressable 
                  style={styles.creamPrimaryButton}
                  onPress={() => {
                    setEditorType('entry');
                    setEditorModalVisible(true);
                  }}
                  accessibilityLabel="Write New Entry"
                >
                  <PenLine size={16} color="#0C0A09" strokeWidth={2} />
                  <Text style={styles.creamPrimaryButtonText}>Write New Entry</Text>
                </Pressable>
              </View>

              <View style={styles.dailyHeroArtworkBox} pointerEvents="none">
                <Image 
                  source={require('@/assets/illustration/journal.illustration.png')}
                  style={styles.dailyHeroImage}
                  resizeMode="contain"
                />
              </View>
            </View>

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeadingSerif}>Recent Entries</Text>
              <Pressable onPress={() => {}} accessibilityLabel="See all entries">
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
                  <Text style={styles.cardTitleSerif}>{entry.title}</Text>
                  <Text style={styles.cardBodyPreview} numberOfLines={2}>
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
            <View style={styles.dreamHeroSection}>
              <View style={styles.heroTextColumn}>
                <Text style={styles.dailyHeroHeadline}>
                  Capture what you dreamed last night
                </Text>
                <Pressable 
                  style={styles.creamPrimaryButton}
                  onPress={() => {
                    setEditorType('dream');
                    setEditorModalVisible(true);
                  }}
                  accessibilityLabel="Write New Dream"
                >
                  <PenLine size={16} color="#0C0A09" strokeWidth={2} />
                  <Text style={styles.creamPrimaryButtonText}>Write New Dream</Text>
                </Pressable>
              </View>

              <View style={styles.dreamHeroArtworkBox} pointerEvents="none">
                <Image 
                  source={require('@/assets/illustration/dream.illustration.png')}
                  style={styles.dreamHeroImage}
                  resizeMode="contain"
                />
              </View>
            </View>

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeadingSerif}>Recent Dreams</Text>
              <Pressable onPress={() => {}} accessibilityLabel="See all dreams">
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
                    <Text style={[styles.cardTitleSerif, { flex: 1 }]}>{dream.title}</Text>
                    <View style={styles.dreamThemeIconSlot}>
                      {renderThemeIcon(dream.theme)}
                    </View>
                  </View>
                  <Text style={styles.cardBodyPreview} numberOfLines={2}>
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
            <View style={styles.sectionHeaderRowSimple}>
              <Text style={styles.sectionHeadingSerif}>Folders</Text>
            </View>

            <View style={styles.folderGrid}>
              {folders.map((folder) => (
                <Pressable 
                  key={folder.id} 
                  style={styles.folderTile}
                  onPress={() => {}}
                >
                  <View style={styles.folderTileIconWrapper}>
                    {renderFolderIcon(folder.icon)}
                  </View>
                  <View style={styles.folderTileTextColumn}>
                    <Text style={styles.folderTileName} numberOfLines={1}>
                      {folder.name}
                    </Text>
                    <Text style={styles.folderTileCount}>
                      {folder.count} notes
                    </Text>
                  </View>
                </Pressable>
              ))}

              <Pressable 
                style={styles.newFolderTileDashed}
                onPress={() => setNewFolderModalVisible(true)}
                accessibilityLabel="Create new folder"
              >
                <FolderPlus size={18} color="#A89E96" strokeWidth={1.6} />
                <Text style={styles.newFolderTileText}>New folder</Text>
              </Pressable>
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
                  <Text style={styles.cardTitleSerif}>{note.title}</Text>
                  <Text 
                    style={note.isWritingType ? styles.cardBodyPreviewSerif : styles.cardBodyPreview} 
                    numberOfLines={3}
                  >
                    {note.preview}
                  </Text>
                  <Text style={styles.cardTimestampMono}>{note.dateTag}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <Pressable 
        style={styles.floatingQuickAddButton}
        onPress={() => setQuickAddVisible(true)}
        accessibilityLabel="Quick Add"
      >
        <Plus size={24} color="#0C0A09" strokeWidth={2.4} />
      </Pressable>

      <Modal
        visible={quickAddVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setQuickAddVisible(false)}
      >
        <Pressable 
          style={styles.modalBackdropOverlay}
          onPress={() => setQuickAddVisible(false)}
        >
          <View style={styles.quickAddSheetContainer}>
            <View style={styles.quickAddSheetHeader}>
              <Text style={styles.quickAddSheetTitle}>Quick Add</Text>
              <Pressable onPress={() => setQuickAddVisible(false)} style={styles.sheetCloseButton}>
                <X size={18} color="#FAF5EE" />
              </Pressable>
            </View>

            <View style={styles.quickAddOptionsList}>
              {getQuickAddOrder().map((opt, i) => (
                <Pressable
                  key={i}
                  style={styles.quickAddOptionItem}
                  onPress={() => {
                    setQuickAddVisible(false);
                    if (opt.type === 'dump') {
                      setDumpModalVisible(true);
                    } else if (opt.type === 'folder') {
                      setNewFolderModalVisible(true);
                    } else {
                      setEditorType(opt.type);
                      setEditorModalVisible(true);
                    }
                  }}
                >
                  <Text style={styles.quickAddOptionText}>{opt.label}</Text>
                  <ArrowRight size={16} color="#A89E96" />
                </Pressable>
              ))}
            </View>
          </View>
        </Pressable>
      </Modal>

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

      <Modal
        visible={newFolderModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setNewFolderModalVisible(false)}
      >
        <Pressable 
          style={styles.modalBackdropOverlay}
          onPress={() => setNewFolderModalVisible(false)}
        >
          <View style={styles.newFolderDialog}>
            <Text style={styles.newFolderDialogTitle}>Create New Folder</Text>
            <TextInput
              style={styles.newFolderInput}
              placeholder="Folder name (e.g. Reflections)"
              placeholderTextColor="#736B63"
              value={newFolderName}
              onChangeText={setNewFolderName}
              autoFocus
            />
            <View style={styles.newFolderButtonsRow}>
              <Pressable 
                style={styles.newFolderCancelBtn}
                onPress={() => setNewFolderModalVisible(false)}
              >
                <Text style={styles.newFolderCancelText}>Cancel</Text>
              </Pressable>
              <Pressable 
                style={styles.newFolderConfirmBtn}
                onPress={handleCreateFolder}
              >
                <Text style={styles.newFolderConfirmText}>Create</Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>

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
    paddingTop: Platform.OS === 'ios' ? 16 : 24,
    paddingBottom: 110,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    marginTop: Platform.OS === 'web' ? 8 : 4,
  },
  headerTitle: {
    fontFamily: Typography.serif,
    fontSize: 24,
    fontWeight: '600',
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
  tooltipBanner: {
    flexDirection: 'row',
    backgroundColor: '#1E1712',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    borderRadius: Radius.md,
    padding: 12,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  tooltipTitle: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Palette.warmApricot,
    marginBottom: 2,
  },
  tooltipDesc: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: '#C8BEB5',
    lineHeight: 16,
  },
  tooltipClose: {
    padding: 4,
    marginLeft: 8,
  },
  segmentTabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 20,
    marginTop: 4,
  },
  segmentTabItem: {
    paddingVertical: 10,
    marginRight: 24,
    position: 'relative',
  },
  segmentTabText: {
    fontFamily: Typography.sans,
    fontSize: 14,
  },
  segmentTabTextActive: {
    fontWeight: '600',
    color: '#FAF5EE',
  },
  segmentTabTextInactive: {
    fontWeight: '400',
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
  dailyHeroSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 140,
    marginBottom: 24,
    overflow: 'hidden',
  },
  dreamHeroSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 140,
    marginBottom: 24,
    overflow: 'hidden',
  },
  heroTextColumn: {
    flex: 1,
    paddingRight: 12,
    zIndex: 2,
  },
  dailyHeroHeadline: {
    fontFamily: Typography.serif,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '500',
    color: '#FAF5EE',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  creamPrimaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FAF5EE',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 8,
  },
  creamPrimaryButtonText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: '#0C0A09',
  },
  dailyHeroArtworkBox: {
    width: 130,
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dailyHeroImage: {
    width: 130,
    height: 130,
  },
  dreamHeroArtworkBox: {
    width: 130,
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dreamHeroImage: {
    width: 130,
    height: 130,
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
    fontFamily: Typography.serif,
    fontSize: 20,
    fontWeight: '600',
    color: '#FAF5EE',
    letterSpacing: -0.3,
  },
  seeAllText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: '#A89E96',
  },
  dayLabelMono: {
    fontFamily: Typography.mono,
    fontSize: 11,
    letterSpacing: 1.2,
    color: '#A89E96',
    marginBottom: 12,
  },
  cardsStack: {
    gap: 12,
    marginBottom: Spacing.xl,
  },
  journalCardSurface: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 16,
  },
  cardTitleSerif: {
    fontFamily: Typography.serif,
    fontSize: 17,
    fontWeight: '600',
    color: '#FAF5EE',
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  cardBodyPreview: {
    fontFamily: Typography.sans,
    fontSize: 14,
    lineHeight: 20,
    color: '#C8BEB5',
    marginBottom: 10,
  },
  cardBodyPreviewSerif: {
    fontFamily: Typography.serif,
    fontSize: 13.5,
    lineHeight: 19,
    color: '#C8BEB5',
    marginBottom: 10,
  },
  cardTimestampMono: {
    fontFamily: Typography.mono,
    fontSize: 11,
    color: '#A89E96',
  },
  dreamCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  dreamThemeIconSlot: {
    marginLeft: 8,
  },
  folderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  folderTile: {
    width: '48.5%',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  folderTileIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  folderTileTextColumn: {
    flex: 1,
  },
  folderTileName: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '500',
    color: '#FAF5EE',
  },
  folderTileCount: {
    fontFamily: Typography.mono,
    fontSize: 11,
    color: '#A89E96',
    marginTop: 2,
  },
  newFolderTileDashed: {
    width: '48.5%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 56,
  },
  newFolderTileText: {
    fontFamily: Typography.sans,
    fontSize: 13.5,
    color: '#A89E96',
  },
  floatingQuickAddButton: {
    position: 'absolute',
    right: 20,
    bottom: 24,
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
  modalBackdropOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  quickAddSheetContainer: {
    backgroundColor: '#161310',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 20,
    paddingBottom: 36,
  },
  quickAddSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  quickAddSheetTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: '#FAF5EE',
  },
  sheetCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickAddOptionsList: {
    gap: 10,
  },
  quickAddOptionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  quickAddOptionText: {
    fontFamily: Typography.sans,
    fontSize: 14.5,
    fontWeight: '500',
    color: '#FAF5EE',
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
    fontFamily: Typography.serif,
    fontSize: 22,
    fontWeight: '600',
    color: '#FAF5EE',
  },
  thoughtDumpSubtitle: {
    fontFamily: Typography.sans,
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
    fontFamily: Typography.sans,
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
    fontFamily: Typography.sans,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0C0A09',
  },
  streamHeading: {
    fontFamily: Typography.serif,
    fontSize: 16,
    fontWeight: '600',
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
    fontFamily: Typography.sans,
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
    fontFamily: Typography.mono,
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
    fontFamily: Typography.sans,
    fontSize: 14,
    color: '#A89E96',
  },
  editorModalTitle: {
    fontFamily: Typography.serif,
    fontSize: 16,
    fontWeight: '600',
    color: '#FAF5EE',
  },
  editorSaveButton: {
    backgroundColor: '#FAF5EE',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 12,
  },
  editorSaveText: {
    fontFamily: Typography.sans,
    fontSize: 13.5,
    fontWeight: '600',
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
    fontFamily: Typography.serif,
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
    fontFamily: Typography.sans,
    fontSize: 12,
    color: '#A89E96',
    textDecorationLine: 'underline',
  },
  editorTitleInput: {
    fontFamily: Typography.serif,
    fontSize: 20,
    fontWeight: '600',
    color: '#FAF5EE',
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    paddingBottom: 8,
  },
  editorBodyInput: {
    fontFamily: Typography.sans,
    fontSize: 15,
    lineHeight: 22,
    color: '#FAF5EE',
    flex: 1,
  },
  newFolderDialog: {
    backgroundColor: '#1C1510',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 20,
    marginHorizontal: 24,
    marginBottom: 'auto',
    marginTop: 'auto',
  },
  newFolderDialogTitle: {
    fontFamily: Typography.serif,
    fontSize: 17,
    fontWeight: '600',
    color: '#FAF5EE',
    marginBottom: 14,
  },
  newFolderInput: {
    backgroundColor: '#120F0D',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    color: '#FAF5EE',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 16,
  },
  newFolderButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  newFolderCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  newFolderCancelText: {
    fontFamily: Typography.sans,
    fontSize: 13.5,
    color: '#A89E96',
  },
  newFolderConfirmBtn: {
    backgroundColor: '#FAF5EE',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  newFolderConfirmText: {
    fontFamily: Typography.sans,
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0C0A09',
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
    fontFamily: Typography.sans,
    fontSize: 14.5,
    color: '#FAF5EE',
  },
  searchResultsScroll: {
    flex: 1,
  },
  searchCategoryHeader: {
    fontFamily: Typography.mono,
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
    fontFamily: Typography.serif,
    fontSize: 15,
    fontWeight: '600',
    color: '#FAF5EE',
    marginBottom: 4,
  },
  searchResultDesc: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: '#C8BEB5',
  },
});
