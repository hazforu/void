import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, Plus } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';
import { useTasksStore } from '@/constants/TasksStore';
import { TodosTab } from '@/components/tasks/TodosTab';
import { HabitsTab } from '@/components/tasks/HabitsTab';
import { LetGoTab } from '@/components/tasks/LetGoTab';
import { AddTaskSheet } from '@/components/tasks/AddTaskSheet';
import { AnimatedPagerView, PagerTabBar, usePagerNav } from '@/components/navigation/PagerTabs';

type PrimaryTab = 'todos' | 'habits' | 'letgo';
const PRIMARY_TABS: PrimaryTab[] = ['todos', 'habits', 'letgo'];

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const { sc, fs } = useScale();

  const {
    tasks,
    habits,
    reset,
    fireflies,
    hasUnreadFirefly,
    toggleTask,
    toggleSubtask,
    addTask,
    updateTask,
    deleteTask,
    toggleHabit,
    toggleHabitPause,
    addHabit,
    updateHabit,
    deleteHabit,
    setupReset,
    updateReset,
    recordSlip,
    recordUrgeResisted,
    releaseAllFireflies,
    clearUnreadFirefly
  } = useTasksStore();

  const [activeTab, setActiveTab] = useState<PrimaryTab>('todos');
  const [showAddTaskSheet, setShowAddTaskSheet] = useState(false);
  const [showAddHabitModal, setShowAddHabitModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);

  const pager = usePagerNav({
    onIndexChange: (i) => setActiveTab(PRIMARY_TABS[i]),
  });

  return (
    <View style={[styles.rootContainer, { paddingTop: insets.top }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { fontSize: fs(24) }]}>Everyday Tasks</Text>
        <View style={styles.headerRightActions}>
          <Pressable
            style={styles.headerSearchBtn}
            onPress={() => setShowSearchModal(true)}
            accessibilityLabel="Search tasks"
          >
            <Search size={sc(20)} color={Palette.obsidianTextMuted} strokeWidth={1.8} />
          </Pressable>
        </View>
      </View>

      <PagerTabBar
        labels={['To-dos', 'Habits', 'Let Go']}
        position={pager.position}
        onPress={pager.goTo}
        style={[styles.primaryTabsBar, activeTab === 'letgo' && styles.primaryTabsBarLetGo]}
        textStyle={[styles.primaryTabText, { fontSize: fs(15) }]}
        activeColor={Palette.obsidianText}
        inactiveColor={Palette.obsidianTextMuted}
        underlineColor={Palette.warmApricot}
      />

      <AnimatedPagerView
        ref={pager.pagerRef}
        style={styles.modeContent}
        initialPage={0}
        offscreenPageLimit={2}
        overScrollMode="never"
        onPageScroll={pager.onPageScroll}
        onPageScrollStateChanged={pager.onPageScrollStateChanged}
        onPageSelected={pager.onPageSelected}
      >
      <View key="todos" collapsable={false} style={styles.page}>
        <TodosTab
          tasks={tasks}
          toggleTask={toggleTask}
          toggleSubtask={toggleSubtask}
          updateTask={updateTask}
          deleteTask={deleteTask}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          showSearchModal={showSearchModal}
          setShowSearchModal={setShowSearchModal}
        />
      </View>

      <View key="habits" collapsable={false} style={styles.page}>
        <HabitsTab
          habits={habits}
          toggleHabit={toggleHabit}
          toggleHabitPause={toggleHabitPause}
          addHabit={addHabit}
          updateHabit={updateHabit}
          deleteHabit={deleteHabit}
          showAddHabitModal={showAddHabitModal}
          setShowAddHabitModal={setShowAddHabitModal}
        />
      </View>

      <View key="letgo" collapsable={false} style={styles.page}>
        <LetGoTab
          reset={reset}
          fireflies={fireflies}
          hasUnreadFirefly={hasUnreadFirefly}
          setupReset={setupReset}
          updateReset={updateReset}
          recordSlip={recordSlip}
          recordUrgeResisted={recordUrgeResisted}
          releaseAllFireflies={releaseAllFireflies}
          clearUnreadFirefly={clearUnreadFirefly}
        />
      </View>
      </AnimatedPagerView>

      {activeTab !== 'letgo' && (
        <Pressable
          style={[styles.floatingQuickAddButton, { bottom: sc(20) }]}
          onPress={() => {
            if (activeTab === 'todos') {
              setShowAddTaskSheet(true);
            } else {
              setShowAddHabitModal(true);
            }
          }}
          accessibilityLabel={activeTab === 'todos' ? 'Add Task' : 'Add Habit'}
        >
          <Plus size={24} color={Palette.ctaText} strokeWidth={2.4} />
        </Pressable>
      )}

      <AddTaskSheet
        visible={showAddTaskSheet}
        onClose={() => setShowAddTaskSheet(false)}
        onAddTask={(newTask) => {
          addTask({
            ...newTask,
            priority: 'Low',
            completed: false
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: Palette.obsidianBg
  },
  modeContent: {
    flex: 1
  },
  page: {
    flex: 1
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14
  },
  headerTitle: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    letterSpacing: -0.3
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  headerSearchBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center'
  },
  primaryTabsBar: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorderSubtle,
    paddingHorizontal: 12,
    marginTop: 8,
    marginBottom: 16
  },
  primaryTabsBarLetGo: {
    marginBottom: 0
  },
  primaryTabText: {
    ...font('sans', '500')
  },
  floatingQuickAddButton: {
    position: 'absolute',
    right: 20,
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
    zIndex: 99
  }
});
