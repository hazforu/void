import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGardenStore, AtmosphereType } from '@/constants/GardenStore';
import { GardenDiscoveryItem } from '@/services/garden/deriveGarden';

import { GardenHeader } from '@/components/grow/GardenHeader';
import { GardenScene } from '@/components/grow/GardenScene';
import { SaplingPill, PathPill } from '@/components/grow/GardenPill';
import { PathScene } from '@/components/grow/Path/PathScene';
import { SaplingHero } from '@/components/grow/Sapling/SaplingHero';
import { CollectionGrid } from '@/components/grow/Collection/CollectionGrid';
import { DiaryBook } from '@/components/grow/Diary/DiaryBook';
import { GardenComparison } from '@/components/grow/PersonalGrowth/GardenComparison';

import { AtmosphereSheet } from '@/components/grow/sheets/AtmosphereSheet';
import { HowGardenGrowsSheet } from '@/components/grow/sheets/HowGardenGrowsSheet';
import { GardenItemSheet } from '@/components/grow/sheets/GardenItemSheet';
import { DiscoverySheet } from '@/components/grow/sheets/DiscoverySheet';

type GrowView = 'main' | 'path' | 'sapling' | 'collection' | 'diary' | 'personalGrowth';

export default function GardenScreen() {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const calculatedHeroHeight = Math.max(340, Math.round(windowHeight - insets.top - insets.bottom - 380));
  const {
    derived,
    atmosphere,
    autoAtmosphere,
    newDiscovery,
    setAtmosphere,
    setAutoAtmosphere,
    dismissDiscovery
  } = useGardenStore();

  const [currentView, setCurrentView] = useState<GrowView>('main');
  const [atmosphereSheetVisible, setAtmosphereSheetVisible] = useState(false);
  const [howGrowsSheetVisible, setHowGrowsSheetVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<GardenDiscoveryItem | null>(null);

  const handleSelectElement = (elementId: string) => {
    const found = derived.unlockedDiscoveries.find((d) => d.id === elementId);
    if (found) {
      setSelectedItem(found);
    } else {
      setSelectedItem({
        id: elementId,
        title: elementId === 'tree' ? derived.stageName : 'Garden Blossom',
        category: 'flower',
        isUnlocked: true,
        unlockedAt: 'Growing with you',
        story: derived.stageSubtitle,
        unlockRequirement: 'Living in your garden',
        iconName: elementId
      });
    }
  };

  const handleExploreDiscovery = (discovery: GardenDiscoveryItem) => {
    dismissDiscovery(discovery.id);
    setSelectedItem(discovery);
  };

  return (
    <View style={styles.root}>
      {currentView === 'main' && (
        <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
          <GardenHeader
            atmosphere={atmosphere}
            onOpenAtmosphere={() => setAtmosphereSheetVisible(true)}
          />

          <ScrollView
            style={styles.mainScrollView}
            contentContainerStyle={[
              styles.mainScrollContent,
              { paddingBottom: insets.bottom + 60 }
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.heroCardWrapper, { minHeight: calculatedHeroHeight }]}>
              <GardenScene
                atmosphere={atmosphere}
                unlockedDiscoveries={derived.unlockedDiscoveries}
                stageIndex={derived.stageIndex}
                habitFlowers={derived.habitFlowers}
                onSelectElement={handleSelectElement}
                cardHeight={calculatedHeroHeight}
                totalCompletedTasks={derived.summary.totalCompletedTasks}
                daysGrown={derived.daysGrown}
              />
            </View>

            <SaplingPill
              stageName={derived.stageName}
              daysGrown={derived.daysGrown}
              subtitle={derived.stageSubtitle}
              onPress={() => setCurrentView('sapling')}
            />

            <PathPill
              onPress={() => setCurrentView('path')}
              latestDayNumber={derived.latestDayNumber}
            />
          </ScrollView>
        </View>
      )}

      {currentView === 'path' && (
        <PathScene
          days={derived.pathDays}
          latestDayNumber={derived.latestDayNumber}
          onBack={() => setCurrentView('main')}
        />
      )}

      {currentView === 'sapling' && (
        <SaplingHero
          daysGrown={derived.daysGrown}
          stageName={derived.stageName}
          stageIndex={derived.stageIndex}
          nextStageName={derived.nextStageName}
          daysToNextStage={derived.daysToNextStage}
          currentMonthActiveDays={derived.summary.currentMonthActiveDays}
          diaryPagesCount={derived.summary.currentMonthDiaryPagesWritten}
          collectionFoundCount={derived.unlockedCount}
          onBack={() => setCurrentView('main')}
          onOpenInfo={() => setHowGrowsSheetVisible(true)}
          onOpenPersonalGrowth={() => setCurrentView('personalGrowth')}
          onOpenDiary={() => setCurrentView('diary')}
          onOpenCollection={() => setCurrentView('collection')}
        />
      )}

      {currentView === 'collection' && (
        <CollectionGrid
          unlockedItems={derived.unlockedDiscoveries}
          lockedItems={derived.lockedDiscoveries}
          onBack={() => setCurrentView('sapling')}
          onSelectItem={(item) => setSelectedItem(item)}
        />
      )}

      {currentView === 'diary' && (
        <DiaryBook
          moments={derived.diaryMoments}
          onBack={() => setCurrentView('sapling')}
        />
      )}

      {currentView === 'personalGrowth' && (
        <GardenComparison
          totalDays={derived.daysGrown}
          currentMonthName={derived.summary.currentMonthName}
          activeDaysCount={derived.summary.currentMonthActiveDays}
          tasksFinishedCount={derived.summary.currentMonthTasksFinished}
          diaryPagesWrittenCount={derived.summary.currentMonthDiaryPagesWritten}
          showYouCameBackCard={derived.summary.hasGapFollowedByReturn}
          onBack={() => setCurrentView('sapling')}
        />
      )}

      <AtmosphereSheet
        visible={atmosphereSheetVisible}
        currentAtmosphere={atmosphere}
        autoAtmosphere={autoAtmosphere}
        onSelectAtmosphere={(atmo) => setAtmosphere(atmo)}
        onToggleAuto={(val) => setAutoAtmosphere(val)}
        onClose={() => setAtmosphereSheetVisible(false)}
      />

      <HowGardenGrowsSheet
        visible={howGrowsSheetVisible}
        onClose={() => setHowGrowsSheetVisible(false)}
      />

      <GardenItemSheet
        item={selectedItem}
        visible={!!selectedItem}
        onClose={() => setSelectedItem(null)}
      />

      <DiscoverySheet
        discovery={newDiscovery}
        visible={!!newDiscovery}
        onExplore={handleExploreDiscovery}
        onDismiss={() => {
          if (newDiscovery) dismissDiscovery(newDiscovery.id);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0806'
  },
  mainContainer: {
    flex: 1
  },
  mainScrollView: {
    flex: 1
  },
  mainScrollContent: {
    flexGrow: 1,
    paddingBottom: 24
  },
  heroCardWrapper: {
    flex: 1,
    minHeight: 400,
    marginBottom: 4
  }
});
