import React, { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  Modal,
  Switch,
  Alert
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Sprout,
  Sun,
  Sunrise,
  Moon,
  CloudRain,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Settings,
  Sparkles,
  Droplets,
  BookHeart,
  Heart,
  Award,
  X,
  Compass,
  Check
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';
import {
  useGardenStore,
  AtmosphereType,
  GardenItem,
  GardenMilestone
} from '@/constants/GardenStore';
import { useTasksStore } from '@/constants/TasksStore';
import { BotanicalGardenSvg } from '@/components/BotanicalGardenSvg';

type ActiveView = 'main' | 'bloom' | 'memories' | 'growth' | 'settings';

export default function GardenScreen() {
  const insets = useSafeAreaInsets();
  const { sc, fs } = useScale();

  const {
    items,
    milestones,
    memories,
    settings,
    effectiveAtmosphere,
    progressPercentage,
    activeCelebration,
    setAtmosphere,
    setAutoAtmosphere,
    setAnimations,
    setAmbience,
    dismissCelebration,
    resetGarden
  } = useGardenStore();

  const tasksStore = useTasksStore();
  const completedTasksCount = tasksStore.tasks.filter((t) => t.completed).length;
  const habitsCount = tasksStore.habits.filter((h) => h.completedToday || h.streak > 0).length;
  const cleanStreakDays = tasksStore.reset.cleanStreakDays;

  const [activeView, setActiveView] = useState<ActiveView>('main');
  const [selectedItem, setSelectedItem] = useState<GardenItem | null>(null);
  const [atmosphereModalVisible, setAtmosphereModalVisible] = useState(false);
  const [memoriesTab, setMemoriesTab] = useState<'garden' | 'reflection'>('garden');
  const [resetConfirmVisible, setResetConfirmVisible] = useState(false);

  const atmosphereMeta: Record<
    AtmosphereType,
    { title: string; subtitle: string; icon: React.ComponentType<any> }
  > = {
    morning: { title: 'Morning Light', subtitle: '6:00 AM – 11:59 AM · Soft dawn sunlight', icon: Sun },
    daylight: { title: 'Daylight Garden', subtitle: '12:00 PM – 5:00 PM · Clear sky & bright foliage', icon: Sunrise },
    sunset: { title: 'Golden Sunset', subtitle: '5:01 PM – 7:30 PM · Terracotta horizon & quiet glow', icon: Sunrise },
    moonlit: { title: 'Moonlit Night', subtitle: '7:31 PM – 5:59 AM · Crescent moon & fireflies', icon: Moon },
    rainy: { title: 'Rainy Garden', subtitle: 'Gentle raindrops nourishing deep roots', icon: CloudRain }
  };

  const currentAtmo = atmosphereMeta[effectiveAtmosphere] || atmosphereMeta.morning;
  const CurrentAtmoIcon = currentAtmo.icon;

  const isStageZero = items.length <= 1;

  return (
    <View style={[styles.rootContainer, { paddingTop: insets.top }]}>
      {activeView === 'main' && (
        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={[styles.mainScrollContent, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.mainHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.mainHeaderTitle, { fontSize: fs(28) }]}>Grow</Text>
              <Text style={[styles.mainHeaderSubtitle, { fontSize: fs(13.5) }]}>
                Your garden, a reflection of your journey.
              </Text>
            </View>
            <Pressable
              style={styles.iconRoundBtn}
              onPress={() => setActiveView('settings')}
              accessibilityLabel="Open garden settings"
            >
              <Settings size={sc(18)} color="#FAF5EE" />
            </Pressable>
          </View>

          <View style={styles.gardenCardWrapper}>
            <BotanicalGardenSvg
              height={sc(270)}
              atmosphere={effectiveAtmosphere}
              items={items}
              onSelectItem={(item) => setSelectedItem(item)}
            />
            <Pressable
              style={styles.atmoPillOverlay}
              onPress={() => setAtmosphereModalVisible(true)}
              accessibilityLabel="Change atmosphere"
            >
              <CurrentAtmoIcon size={sc(12)} color={Palette.warmApricot} />
              <Text style={[styles.atmoPillText, { fontSize: fs(11) }]}>{currentAtmo.title}</Text>
              <ChevronDown size={sc(12)} color="#A89E96" />
            </Pressable>
          </View>

          <Pressable
            style={styles.growthCard}
            onPress={() => setActiveView('bloom')}
            accessibilityLabel="Open Bloom Garden"
          >
            <View style={styles.growthCardIconWrap}>
              <Sprout size={sc(20)} color={Palette.warmApricot} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.growthCardTitle, { fontSize: fs(15) }]}>
                {isStageZero ? 'A new chapter begins.' : 'Your garden is blooming.'}
              </Text>
              <Text style={[styles.growthCardSub, { fontSize: fs(12) }]}>
                Tap anywhere to explore Bloom Garden
              </Text>
            </View>
            <ChevronRight size={sc(16)} color="#A89E96" />
          </Pressable>

          <View style={styles.quickActionsRow}>
            <Pressable
              style={styles.quickActionTile}
              onPress={() => setActiveView('memories')}
              accessibilityLabel="View memories"
            >
              <BookHeart size={sc(18)} color={Palette.warmApricot} />
              <Text style={[styles.quickActionTitle, { fontSize: fs(13) }]}>Memories</Text>
              <Text style={[styles.quickActionSub, { fontSize: fs(11) }]}>
                {memories.length} bloomed moments
              </Text>
            </Pressable>

            <Pressable
              style={styles.quickActionTile}
              onPress={() => setActiveView('growth')}
              accessibilityLabel="View garden growth"
            >
              <Award size={sc(18)} color={Palette.warmApricot} />
              <Text style={[styles.quickActionTitle, { fontSize: fs(13) }]}>Garden Growth</Text>
              <Text style={[styles.quickActionSub, { fontSize: fs(11) }]}>
                {progressPercentage}% mature
              </Text>
            </Pressable>
          </View>

          <View style={styles.restingCard}>
            <Sparkles size={sc(14)} color={Palette.warmApricot} style={{ marginTop: 2 }} />
            <Text style={[styles.restingCardText, { fontSize: fs(12.5) }]}>
              You don't have to make progress every day. Rest is part of your journey, too.
            </Text>
          </View>
        </ScrollView>
      )}

      {activeView === 'bloom' && (
        <View style={styles.fullScreenView}>
          <View style={styles.subviewHeader}>
            <Pressable
              style={styles.subviewBackBtn}
              onPress={() => setActiveView('main')}
              accessibilityLabel="Return to Grow"
            >
              <ChevronLeft size={sc(22)} color="#FAF5EE" />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[styles.subviewTitle, { fontSize: fs(18) }]}>Bloom Garden</Text>
              <Text style={[styles.subviewSubtitle, { fontSize: fs(12) }]}>
                A quiet space, where your efforts grow into something beautiful.
              </Text>
            </View>
            <Pressable
              style={styles.subviewBackBtn}
              onPress={() => setActiveView('settings')}
              accessibilityLabel="Garden settings"
            >
              <Settings size={sc(18)} color="#FAF5EE" />
            </Pressable>
          </View>

          <View style={styles.bloomAtmoBar}>
            <Pressable
              style={styles.bloomAtmoDropdown}
              onPress={() => setAtmosphereModalVisible(true)}
              accessibilityLabel="Select atmosphere"
            >
              <CurrentAtmoIcon size={sc(13)} color={Palette.warmApricot} />
              <Text style={[styles.bloomAtmoText, { fontSize: fs(12.5) }]}>{currentAtmo.title}</Text>
              <ChevronDown size={sc(13)} color="#A89E96" />
            </Pressable>
          </View>

          <View style={styles.bloomCanvasContainer}>
            <BotanicalGardenSvg
              height={sc(310)}
              atmosphere={effectiveAtmosphere}
              items={items}
              onSelectItem={(item) => setSelectedItem(item)}
            />
            <Text style={[styles.tapExploreHint, { fontSize: fs(11) }]}>
              Tap anywhere in the garden to explore
            </Text>
          </View>

          <View style={styles.progressBarCard}>
            <View style={styles.progressTopRow}>
              <View style={styles.progressLeftLabelGroup}>
                <Sprout size={sc(16)} color={Palette.warmApricot} />
                <Text style={[styles.progressLabelText, { fontSize: fs(12.5) }]}>Garden Progress</Text>
              </View>
              <Text style={[styles.progressValueText, { fontSize: fs(12.5) }]}>
                {progressPercentage}%
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
            </View>
          </View>

          <View style={styles.unlockedChipsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.unlockedChipsRow}>
              {items.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.unlockedChip}
                  onPress={() => setSelectedItem(item)}
                  accessibilityLabel={item.title}
                >
                  <Text style={[styles.unlockedChipText, { fontSize: fs(11.5) }]}>{item.title}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      )}

      {activeView === 'memories' && (
        <View style={styles.fullScreenView}>
          <View style={styles.subviewHeader}>
            <Pressable
              style={styles.subviewBackBtn}
              onPress={() => setActiveView('main')}
              accessibilityLabel="Back to Grow"
            >
              <ChevronLeft size={sc(22)} color="#FAF5EE" />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[styles.subviewTitle, { fontSize: fs(18) }]}>Memories</Text>
              <Text style={[styles.subviewSubtitle, { fontSize: fs(12) }]}>
                Moments that bloomed forever
              </Text>
            </View>
            <View style={{ width: sc(36) }} />
          </View>

          <View style={styles.segmentedControl}>
            <Pressable
              style={[styles.segmentBtn, memoriesTab === 'garden' ? styles.segmentBtnActive : null]}
              onPress={() => setMemoriesTab('garden')}
              accessibilityLabel="Garden memories"
            >
              <Text style={[styles.segmentText, memoriesTab === 'garden' ? styles.segmentTextActive : null, { fontSize: fs(12.5) }]}>
                Garden Memories
              </Text>
            </Pressable>
            <Pressable
              style={[styles.segmentBtn, memoriesTab === 'reflection' ? styles.segmentBtnActive : null]}
              onPress={() => setMemoriesTab('reflection')}
              accessibilityLabel="Reflections"
            >
              <Text style={[styles.segmentText, memoriesTab === 'reflection' ? styles.segmentTextActive : null, { fontSize: fs(12.5) }]}>
                Reflections
              </Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={[styles.memoriesListContent, { paddingBottom: insets.bottom + 60 }]}
            showsVerticalScrollIndicator={false}
          >
            {memories
              .filter((m) => m.type === memoriesTab)
              .map((mem) => (
                <View key={mem.id} style={styles.memoryCard}>
                  <View style={styles.memoryCardTopRow}>
                    <Sprout size={sc(14)} color={Palette.warmApricot} />
                    <Text style={[styles.memoryDateTag, { fontSize: fs(11) }]}>{mem.date}</Text>
                  </View>
                  <Text style={[styles.memoryQuoteText, { fontSize: fs(15) }]}>
                    "{mem.quote}"
                  </Text>
                </View>
              ))}

            {memories.filter((m) => m.type === memoriesTab).length === 0 && (
              <View style={styles.emptyStateBox}>
                <BookHeart size={sc(28)} color={Palette.obsidianTextMuted} />
                <Text style={[styles.emptyStateTitle, { fontSize: fs(15) }]}>Quiet Sanctuary</Text>
                <Text style={[styles.emptyStateSub, { fontSize: fs(12.5) }]}>
                  Every thoughtful reflection and habit milestone will blossom here as a lasting memory.
                </Text>
              </View>
            )}

            <Pressable
              style={styles.primaryActionButton}
              onPress={() => setActiveView('bloom')}
              accessibilityLabel="Explore Garden"
            >
              <Text style={[styles.primaryActionText, { fontSize: fs(14) }]}>Explore Garden</Text>
            </Pressable>
          </ScrollView>
        </View>
      )}

      {activeView === 'growth' && (
        <View style={styles.fullScreenView}>
          <View style={styles.subviewHeader}>
            <Pressable
              style={styles.subviewBackBtn}
              onPress={() => setActiveView('main')}
              accessibilityLabel="Back to Grow"
            >
              <ChevronLeft size={sc(22)} color="#FAF5EE" />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[styles.subviewTitle, { fontSize: fs(18) }]}>Garden Growth</Text>
              <Text style={[styles.subviewSubtitle, { fontSize: fs(12) }]}>
                Your consistency is helping your garden flourish.
              </Text>
            </View>
            <View style={{ width: sc(36) }} />
          </View>

          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={[styles.growthListContent, { paddingBottom: insets.bottom + 60 }]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.growthStatsCard}>
              <View style={styles.growthStatCol}>
                <Droplets size={sc(20)} color="#7CA9BA" />
                <Text style={[styles.growthStatNumber, { fontSize: fs(18) }]}>{completedTasksCount}</Text>
                <Text style={[styles.growthStatLabel, { fontSize: fs(11) }]}>Tasks Nourished</Text>
              </View>
              <View style={styles.growthStatDivider} />
              <View style={styles.growthStatCol}>
                <Sprout size={sc(20)} color="#8FA287" />
                <Text style={[styles.growthStatNumber, { fontSize: fs(18) }]}>{habitsCount}</Text>
                <Text style={[styles.growthStatLabel, { fontSize: fs(11) }]}>Habits Rooted</Text>
              </View>
              <View style={styles.growthStatDivider} />
              <View style={styles.growthStatCol}>
                <Sparkles size={sc(20)} color={Palette.warmApricot} />
                <Text style={[styles.growthStatNumber, { fontSize: fs(18) }]}>{cleanStreakDays}</Text>
                <Text style={[styles.growthStatLabel, { fontSize: fs(11) }]}>Clean Days</Text>
              </View>
            </View>

            <Text style={[styles.sectionHeading, { fontSize: fs(14) }]}>Botanical Ecosystem</Text>
            <View style={styles.itemsListContainer}>
              {items.map((item, idx) => (
                <Pressable
                  key={item.id}
                  style={styles.itemHistoryRow}
                  onPress={() => setSelectedItem(item)}
                  accessibilityLabel={item.title}
                >
                  <View style={styles.itemDot} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.itemHistoryTitle, { fontSize: fs(14) }]}>{item.title}</Text>
                    <Text style={[styles.itemHistoryDesc, { fontSize: fs(12) }]}>{item.subtitle}</Text>
                  </View>
                  <Text style={[styles.itemHistoryTag, { fontSize: fs(10.5) }]}>{item.unlockedAt}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              style={styles.primaryActionButton}
              onPress={() => setActiveView('bloom')}
              accessibilityLabel="Explore Garden"
            >
              <Text style={[styles.primaryActionText, { fontSize: fs(14) }]}>Explore Garden</Text>
            </Pressable>
          </ScrollView>
        </View>
      )}

      {activeView === 'settings' && (
        <View style={styles.fullScreenView}>
          <View style={styles.subviewHeader}>
            <Pressable
              style={styles.subviewBackBtn}
              onPress={() => setActiveView('main')}
              accessibilityLabel="Back to Grow"
            >
              <ChevronLeft size={sc(22)} color="#FAF5EE" />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[styles.subviewTitle, { fontSize: fs(18) }]}>Garden Settings</Text>
              <Text style={[styles.subviewSubtitle, { fontSize: fs(12) }]}>
                Personalize your botanical environment
              </Text>
            </View>
            <View style={{ width: sc(36) }} />
          </View>

          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={[styles.settingsScrollContent, { paddingBottom: insets.bottom + 60 }]}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.sectionHeading, { fontSize: fs(14) }]}>Atmosphere</Text>

            <View style={styles.settingToggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.settingRowLabel, { fontSize: fs(14) }]}>Automatic Atmosphere</Text>
                <Text style={[styles.settingRowSub, { fontSize: fs(12) }]}>
                  Transitions with your local real-world time
                </Text>
              </View>
              <Switch
                value={settings.autoAtmosphere}
                onValueChange={setAutoAtmosphere}
                trackColor={{ false: '#261F1A', true: Palette.warmApricot }}
                thumbColor="#FAF5EE"
              />
            </View>

            <View style={styles.atmoCardsGrid}>
              {(['morning', 'daylight', 'sunset', 'moonlit', 'rainy'] as AtmosphereType[]).map((atm) => {
                const meta = atmosphereMeta[atm];
                const Icon = meta.icon;
                const isSelected = !settings.autoAtmosphere && settings.manualAtmosphere === atm;
                return (
                  <Pressable
                    key={atm}
                    style={[styles.atmoCard, isSelected ? styles.atmoCardSelected : null]}
                    onPress={() => setAtmosphere(atm)}
                    accessibilityLabel={meta.title}
                  >
                    <Icon size={sc(18)} color={isSelected ? Palette.warmApricot : '#FAF5EE'} />
                    <Text style={[styles.atmoCardText, isSelected ? { color: Palette.warmApricot } : null, { fontSize: fs(12) }]}>
                      {meta.title}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.sectionHeading, { fontSize: fs(14), marginTop: 24 }]}>Preferences</Text>
            <View style={styles.settingsGroup}>
              <View style={styles.settingToggleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.settingRowLabel, { fontSize: fs(14) }]}>Garden Animations</Text>
                  <Text style={[styles.settingRowSub, { fontSize: fs(12) }]}>
                    Delicate butterflies and swaying foliage
                  </Text>
                </View>
                <Switch
                  value={settings.animationsEnabled}
                  onValueChange={setAnimations}
                  trackColor={{ false: '#261F1A', true: Palette.warmApricot }}
                  thumbColor="#FAF5EE"
                />
              </View>

              <View style={styles.settingDivider} />

              <View style={styles.settingToggleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.settingRowLabel, { fontSize: fs(14) }]}>Garden Ambience</Text>
                  <Text style={[styles.settingRowSub, { fontSize: fs(12) }]}>
                    Subtle background nature soundscape
                  </Text>
                </View>
                <Switch
                  value={settings.ambienceEnabled}
                  onValueChange={setAmbience}
                  trackColor={{ false: '#261F1A', true: Palette.warmApricot }}
                  thumbColor="#FAF5EE"
                />
              </View>
            </View>

            <Text style={[styles.sectionHeading, { fontSize: fs(14), marginTop: 28 }]}>Sanctuary Management</Text>
            <Pressable
              style={styles.resetGardenBtn}
              onPress={() => setResetConfirmVisible(true)}
              accessibilityLabel="Reset Garden"
            >
              <Text style={[styles.resetGardenBtnText, { fontSize: fs(13.5) }]}>Reset Garden</Text>
            </Pressable>
          </ScrollView>
        </View>
      )}

      {selectedItem && (
        <Modal
          visible={true}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedItem(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.itemDetailCard}>
              <Pressable
                style={styles.detailCloseBtn}
                onPress={() => setSelectedItem(null)}
                accessibilityLabel="Close details"
              >
                <X size={sc(18)} color="#FAF5EE" />
              </Pressable>

              <View style={styles.detailIllustrationCircle}>
                <Sprout size={sc(40)} color={Palette.warmApricot} />
              </View>

              <Text style={[styles.detailTitle, { fontSize: fs(20) }]}>{selectedItem.title}</Text>
              <Text style={[styles.detailSubtitle, { fontSize: fs(13) }]}>{selectedItem.subtitle}</Text>

              <View style={styles.detailDescriptionBox}>
                <Text style={[styles.detailDescriptionText, { fontSize: fs(13.5) }]}>
                  {selectedItem.description}
                </Text>
              </View>

              {selectedItem.memoryQuote ? (
                <View style={styles.detailQuoteBox}>
                  <Text style={[styles.detailQuoteText, { fontSize: fs(13) }]}>
                    "{selectedItem.memoryQuote}"
                  </Text>
                </View>
              ) : null}

              <Pressable
                style={styles.detailActionButton}
                onPress={() => setSelectedItem(null)}
                accessibilityLabel="Keep Going"
              >
                <Text style={[styles.detailActionText, { fontSize: fs(14) }]}>Keep Going</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}

      <Modal
        visible={atmosphereModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAtmosphereModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.atmoSheet}>
            <View style={styles.atmoSheetHeader}>
              <Text style={[styles.atmoSheetTitle, { fontSize: fs(17) }]}>Atmosphere</Text>
              <Pressable
                style={styles.detailCloseBtn}
                onPress={() => setAtmosphereModalVisible(false)}
                accessibilityLabel="Close"
              >
                <X size={sc(18)} color="#FAF5EE" />
              </Pressable>
            </View>

            <View style={styles.sheetAutoRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.settingRowLabel, { fontSize: fs(13.5) }]}>Automatic Time Transition</Text>
                <Text style={[styles.settingRowSub, { fontSize: fs(11.5) }]}>
                  Follows local device time
                </Text>
              </View>
              <Switch
                value={settings.autoAtmosphere}
                onValueChange={(val) => {
                  setAutoAtmosphere(val);
                }}
                trackColor={{ false: '#261F1A', true: Palette.warmApricot }}
                thumbColor="#FAF5EE"
              />
            </View>

            {(['morning', 'daylight', 'sunset', 'moonlit', 'rainy'] as AtmosphereType[]).map((atm) => {
              const meta = atmosphereMeta[atm];
              const Icon = meta.icon;
              const isSelected = !settings.autoAtmosphere && settings.manualAtmosphere === atm;
              return (
                <Pressable
                  key={atm}
                  style={[styles.atmoSheetOption, isSelected ? styles.atmoSheetOptionSelected : null]}
                  onPress={() => {
                    setAtmosphere(atm);
                    setAtmosphereModalVisible(false);
                  }}
                  accessibilityLabel={meta.title}
                >
                  <Icon size={sc(18)} color={isSelected ? Palette.warmApricot : '#FAF5EE'} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.atmoSheetOptionTitle, isSelected ? { color: Palette.warmApricot } : null, { fontSize: fs(13.5) }]}>
                      {meta.title}
                    </Text>
                    <Text style={[styles.atmoSheetOptionSub, { fontSize: fs(11.5) }]}>{meta.subtitle}</Text>
                  </View>
                  {isSelected && <Check size={sc(16)} color={Palette.warmApricot} />}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>

      {activeCelebration && (
        <Modal
          visible={true}
          transparent
          animationType="fade"
          onRequestClose={dismissCelebration}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.celebrationCard}>
              <View style={styles.celebrationGlowIcon}>
                <Sparkles size={sc(48)} color={Palette.warmApricot} />
              </View>
              <Text style={[styles.celebrationTitle, { fontSize: fs(21) }]}>Milestone Unlocked!</Text>
              <Text style={[styles.celebrationMilestoneName, { fontSize: fs(16) }]}>
                {activeCelebration.title}
              </Text>
              <Text style={[styles.celebrationSubtitle, { fontSize: fs(13) }]}>
                {activeCelebration.subtitle}
              </Text>
              <Pressable
                style={styles.primaryActionButton}
                onPress={dismissCelebration}
                accessibilityLabel="Continue"
              >
                <Text style={[styles.primaryActionText, { fontSize: fs(14) }]}>Continue</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}

      {resetConfirmVisible && (
        <Modal
          visible={true}
          transparent
          animationType="fade"
          onRequestClose={() => setResetConfirmVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.itemDetailCard}>
              <Text style={[styles.detailTitle, { fontSize: fs(18) }]}>Reset Sanctuary Garden?</Text>
              <Text style={[styles.detailDescriptionText, { fontSize: fs(13), marginVertical: 14 }]}>
                This resets your garden to the initial sprout. Your notes, journals, tasks, and habit streaks will remain completely safe.
              </Text>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                <Pressable
                  style={[styles.primaryActionButton, { flex: 1, backgroundColor: '#2E221B' }]}
                  onPress={() => setResetConfirmVisible(false)}
                >
                  <Text style={[styles.primaryActionText, { color: '#FAF5EE' }]}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={[styles.primaryActionButton, { flex: 1, backgroundColor: '#8B3A2B' }]}
                  onPress={() => {
                    resetGarden();
                    setResetConfirmVisible(false);
                    setActiveView('main');
                  }}
                >
                  <Text style={[styles.primaryActionText, { color: '#FAF5EE' }]}>Reset</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: Palette.obsidianBg
  },
  scrollContainer: {
    flex: 1
  },
  mainScrollContent: {
    paddingHorizontal: 18,
    paddingTop: 12
  },
  mainHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  mainHeaderTitle: {
    ...font('serif', '600'),
    color: '#FAF5EE',
    letterSpacing: -0.4
  },
  mainHeaderSubtitle: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 3
  },
  iconRoundBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    alignItems: 'center',
    justifyContent: 'center'
  },
  gardenCardWrapper: {
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    backgroundColor: '#14100D',
    marginBottom: 16
  },
  atmoPillOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(20, 16, 13, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)'
  },
  atmoPillText: {
    ...font('sans', '500'),
    color: '#FAF5EE'
  },
  growthCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14
  },
  growthCardIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(212, 163, 115, 0.12)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  growthCardTitle: {
    ...font('serif', '500'),
    color: '#FAF5EE'
  },
  growthCardSub: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14
  },
  quickActionTile: {
    flex: 1,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    borderRadius: 16,
    padding: 14,
    gap: 4
  },
  quickActionTitle: {
    ...font('serif', '600'),
    color: '#FAF5EE',
    marginTop: 4
  },
  quickActionSub: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted
  },
  restingCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(212, 163, 115, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  restingCardText: {
    flex: 1,
    ...font('sans', '400'),
    color: '#D4A373',
    lineHeight: 18
  },
  fullScreenView: {
    flex: 1,
    backgroundColor: Palette.obsidianBg
  },
  subviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorder
  },
  subviewBackBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center'
  },
  subviewTitle: {
    ...font('serif', '600'),
    color: '#FAF5EE'
  },
  subviewSubtitle: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  bloomAtmoBar: {
    alignItems: 'center',
    paddingVertical: 8
  },
  bloomAtmoDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16
  },
  bloomAtmoText: {
    ...font('sans', '500'),
    color: '#FAF5EE'
  },
  bloomCanvasContainer: {
    marginHorizontal: 16,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Palette.obsidianBorder
  },
  tapExploreHint: {
    ...font('mono', '400'),
    color: Palette.obsidianTextSubtle,
    textAlign: 'center',
    paddingVertical: 6,
    backgroundColor: '#14100D'
  },
  progressBarCard: {
    marginHorizontal: 16,
    marginTop: 14,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    borderRadius: 16,
    padding: 14
  },
  progressTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  progressLeftLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  progressLabelText: {
    ...font('sans', '500'),
    color: '#FAF5EE'
  },
  progressValueText: {
    ...font('mono', '500'),
    color: Palette.warmApricot
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: Palette.warmApricot,
    borderRadius: 3
  },
  unlockedChipsContainer: {
    marginTop: 12,
    paddingHorizontal: 16
  },
  unlockedChipsRow: {
    gap: 8
  },
  unlockedChip: {
    backgroundColor: Palette.obsidianSurfaceElevated,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12
  },
  unlockedChipText: {
    ...font('sans', '500'),
    color: '#FAF5EE'
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8
  },
  segmentBtnActive: {
    backgroundColor: Palette.obsidianSurfaceElevated
  },
  segmentText: {
    ...font('sans', '500'),
    color: Palette.obsidianTextMuted
  },
  segmentTextActive: {
    color: Palette.warmApricot
  },
  memoriesListContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12
  },
  memoryCard: {
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    borderRadius: 16,
    padding: 14
  },
  memoryCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  memoryDateTag: {
    ...font('mono', '400'),
    color: Palette.obsidianTextMuted
  },
  memoryQuoteText: {
    ...font('serif', '400'),
    color: '#FAF5EE',
    lineHeight: 22
  },
  emptyStateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 8
  },
  emptyStateTitle: {
    ...font('serif', '600'),
    color: '#FAF5EE'
  },
  emptyStateSub: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    textAlign: 'center',
    maxWidth: '80%'
  },
  primaryActionButton: {
    backgroundColor: Palette.warmApricot,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12
  },
  primaryActionText: {
    ...font('sans', '600'),
    color: '#0C0A09'
  },
  growthListContent: {
    paddingHorizontal: 16,
    paddingTop: 16
  },
  growthStatsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    borderRadius: 18,
    paddingVertical: 16,
    marginBottom: 20
  },
  growthStatCol: {
    alignItems: 'center',
    gap: 4
  },
  growthStatNumber: {
    ...font('mono', '500'),
    color: '#FAF5EE'
  },
  growthStatLabel: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted
  },
  growthStatDivider: {
    width: 1,
    height: 36,
    backgroundColor: Palette.obsidianBorder
  },
  sectionHeading: {
    ...font('serif', '600'),
    color: '#FAF5EE',
    marginBottom: 10
  },
  itemsListContainer: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    overflow: 'hidden',
    marginBottom: 16
  },
  itemHistoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorder
  },
  itemDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.warmApricot
  },
  itemHistoryTitle: {
    ...font('serif', '500'),
    color: '#FAF5EE'
  },
  itemHistoryDesc: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  itemHistoryTag: {
    ...font('mono', '400'),
    color: Palette.warmApricot
  },
  settingsScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16
  },
  settingToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10
  },
  settingRowLabel: {
    ...font('sans', '500'),
    color: '#FAF5EE'
  },
  settingRowSub: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  atmoCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10
  },
  atmoCard: {
    width: '31%',
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 6
  },
  atmoCardSelected: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.12)'
  },
  atmoCardText: {
    ...font('sans', '500'),
    color: '#FAF5EE'
  },
  settingsGroup: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 14,
    paddingVertical: 4
  },
  settingDivider: {
    height: 1,
    backgroundColor: Palette.obsidianBorder
  },
  resetGardenBtn: {
    borderWidth: 1,
    borderColor: 'rgba(196, 70, 50, 0.4)',
    backgroundColor: 'rgba(196, 70, 50, 0.08)',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center'
  },
  resetGardenBtnText: {
    ...font('sans', '500'),
    color: '#E06D5E'
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20
  },
  itemDetailCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#1A1410',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 20,
    alignItems: 'center',
    position: 'relative'
  },
  detailCloseBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center'
  },
  detailIllustrationCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(212, 163, 115, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14
  },
  detailTitle: {
    ...font('serif', '600'),
    color: '#FAF5EE',
    textAlign: 'center'
  },
  detailSubtitle: {
    ...font('sans', '400'),
    color: Palette.warmApricot,
    marginTop: 4,
    textAlign: 'center'
  },
  detailDescriptionBox: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    padding: 12,
    marginVertical: 14,
    width: '100%'
  },
  detailDescriptionText: {
    ...font('sans', '400'),
    color: '#D4CDC5',
    lineHeight: 19,
    textAlign: 'center'
  },
  detailQuoteBox: {
    borderLeftWidth: 2,
    borderLeftColor: Palette.warmApricot,
    paddingLeft: 10,
    marginBottom: 16,
    width: '100%'
  },
  detailQuoteText: {
    ...font('serif', '400'),
    color: '#FAF5EE',
    fontStyle: 'italic'
  },
  detailActionButton: {
    width: '100%',
    backgroundColor: Palette.warmApricot,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center'
  },
  detailActionText: {
    ...font('sans', '600'),
    color: '#0C0A09'
  },
  atmoSheet: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#18120E',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 18
  },
  atmoSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  atmoSheetTitle: {
    ...font('serif', '600'),
    color: '#FAF5EE'
  },
  sheetAutoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12
  },
  atmoSheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 4
  },
  atmoSheetOptionSelected: {
    backgroundColor: 'rgba(212, 163, 115, 0.12)'
  },
  atmoSheetOptionTitle: {
    ...font('sans', '500'),
    color: '#FAF5EE'
  },
  atmoSheetOptionSub: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  celebrationCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#1C1510',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.4)',
    padding: 24,
    alignItems: 'center'
  },
  celebrationGlowIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(212, 163, 115, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14
  },
  celebrationTitle: {
    ...font('serif', '600'),
    color: '#FAF5EE',
    marginBottom: 6
  },
  celebrationMilestoneName: {
    ...font('sans', '600'),
    color: Palette.warmApricot,
    marginBottom: 8
  },
  celebrationSubtitle: {
    ...font('sans', '400'),
    color: '#D4CDC5',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 18
  }
});
