import { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, Plus } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { Spacing, font } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';
import { useTasksStore } from '@/constants/TasksStore';
import { TodosTab } from '@/components/tasks/TodosTab';
import { HabitsTab } from '@/components/tasks/HabitsTab';
import { LetGoTab } from '@/components/tasks/LetGoTab';
import { AddTaskSheet } from '@/components/tasks/AddTaskSheet';
import { TasksSearchModal } from '@/components/tasks/TasksSearchModal';
import { AnimatedPagerView, PagerTabBar, usePagerNav } from '@/components/navigation/PagerTabs';

type PrimaryTab = 'todos' | 'habits' | 'letgo';
const PRIMARY_TABS: PrimaryTab[] = ['todos', 'habits', 'letgo'];

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const { sc } = useScale();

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
  const [showSearchModal, setShowSearchModal] = useState(false);

  const pager = usePagerNav({
    onIndexChange: (i) => setActiveTab(PRIMARY_TABS[i]),
  });

  return (
    <View style={styles.rootContainer}>
      <View style={[styles.headerWrap, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Everyday Tasks</Text>
          <View style={styles.headerRightActions}>
            <Pressable
              style={styles.headerActionButton}
              onPress={() => setShowSearchModal(true)}
              accessibilityLabel="Search tasks"
            >
              <Search size={19} color="#A89E96" strokeWidth={1.6} />
            </Pressable>
          </View>
        </View>

        <PagerTabBar
          labels={['To-dos', 'Habits', 'Let Go']}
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

      <TasksSearchModal
        visible={showSearchModal}
        tasks={tasks}
        habits={habits}
        onClose={() => setShowSearchModal(false)}
        onToggleTask={toggleTask}
        onToggleHabit={toggleHabit}
        onJumpToTab={pager.goTo}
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
  headerWrap: {
    paddingHorizontal: Spacing.base
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 38,
    marginBottom: 14
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.3,
    color: '#FAF5EE'
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  headerActionButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  segmentTabBar: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)'
  },
  segmentTabText: {
    ...font('sans', '500'),
    fontSize: 14.5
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
