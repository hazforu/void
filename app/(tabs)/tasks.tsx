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

type PrimaryTab = 'todos' | 'habits' | 'letgo';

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
    awardMilestone,
    releaseAllFireflies,
    clearUnreadFirefly
  } = useTasksStore();

  const [activeTab, setActiveTab] = useState<PrimaryTab>('todos');
  const [showAddTaskSheet, setShowAddTaskSheet] = useState(false);
  const [showAddHabitModal, setShowAddHabitModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);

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

      <View style={[styles.primaryTabsBar, activeTab === 'letgo' && styles.primaryTabsBarLetGo]}>
        <Pressable
          style={styles.primaryTabItem}
          onPress={() => setActiveTab('todos')}
          accessibilityLabel="To-dos"
        >
          <Text
            style={[
              styles.primaryTabText,
              activeTab === 'todos' ? styles.primaryTabTextActive : styles.primaryTabTextInactive,
              { fontSize: fs(15) }
            ]}
          >
            To-dos
          </Text>
          {activeTab === 'todos' && <View style={styles.primaryTabUnderline} />}
        </Pressable>

        <Pressable
          style={styles.primaryTabItem}
          onPress={() => setActiveTab('habits')}
          accessibilityLabel="Habits"
        >
          <Text
            style={[
              styles.primaryTabText,
              activeTab === 'habits' ? styles.primaryTabTextActive : styles.primaryTabTextInactive,
              { fontSize: fs(15) }
            ]}
          >
            Habits
          </Text>
          {activeTab === 'habits' && <View style={styles.primaryTabUnderline} />}
        </Pressable>

        <Pressable
          style={styles.primaryTabItem}
          onPress={() => setActiveTab('letgo')}
          accessibilityLabel="Let Go"
        >
          <Text
            style={[
              styles.primaryTabText,
              activeTab === 'letgo' ? styles.primaryTabTextActive : styles.primaryTabTextInactive,
              { fontSize: fs(15) }
            ]}
          >
            Let Go
          </Text>
          {activeTab === 'letgo' && <View style={styles.primaryTabUnderline} />}
        </Pressable>
      </View>

      {activeTab === 'todos' && (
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
      )}

      {activeTab === 'habits' && (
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
      )}

      {activeTab === 'letgo' && (
        <LetGoTab
          reset={reset}
          fireflies={fireflies}
          hasUnreadFirefly={hasUnreadFirefly}
          setupReset={setupReset}
          updateReset={updateReset}
          recordSlip={recordSlip}
          recordUrgeResisted={recordUrgeResisted}
          awardMilestone={awardMilestone}
          releaseAllFireflies={releaseAllFireflies}
          clearUnreadFirefly={clearUnreadFirefly}
        />
      )}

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
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorderSubtle,
    paddingHorizontal: 12,
    marginTop: 8,
    marginBottom: 16
  },
  primaryTabsBarLetGo: {
    marginBottom: 0
  },
  primaryTabItem: {
    paddingVertical: 10,
    alignItems: 'center',
    position: 'relative'
  },
  primaryTabText: {
    ...font('sans', '500')
  },
  primaryTabTextActive: {
    color: Palette.obsidianText
  },
  primaryTabTextInactive: {
    color: Palette.obsidianTextMuted
  },
  primaryTabUnderline: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 2.5,
    backgroundColor: Palette.warmApricot,
    borderRadius: 1.5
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
