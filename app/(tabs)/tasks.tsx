import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  TextInput,
  Modal,
  Animated,
  Easing,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CheckCircle2,
  Circle,
  Calendar as CalendarIcon,
  Clock,
  Plus,
  X,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  Settings,
  Flame,
  Trophy,
  Bell,
  Flag,
  Folder,
  Sprout,
  Footprints,
  Droplets,
  BookOpen,
  Check
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font, Radius } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';
import {
  useTasksStore,
  HabitItem
} from '@/constants/TasksStore';
import {
  LanternIllustrationSvg,
  BookSproutIllustrationSvg,
  JarButterflyIllustrationSvg,
  ButterflyHaloSvg,
  SoftHeartSvg
} from '@/components/TasksIllustrations';

type SectionType = 'todos' | 'build' | 'letgo';
type FilterType = 'today' | 'upcoming' | 'completed';
type BreathingPhase = 'Inhale' | 'Hold' | 'Exhale';

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const { sc, fs } = useScale();
  const styles = useMemo(() => makeStyles(sc, fs), [sc, fs]);

  const {
    tasks,
    habits,
    reset,
    toggleTask,
    addTask,
    toggleHabit,
    toggleHabitPause,
    addHabit,
    setupReset,
    recordSlip
  } = useTasksStore();

  const [activeSection, setActiveSection] = useState<SectionType>('todos');
  const [activeFilter, setActiveFilter] = useState<FilterType>('today');

  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('Today');
  const [newTaskReminder, setNewTaskReminder] = useState('None');
  const [newTaskPriority, setNewTaskPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [newTaskCategory, setNewTaskCategory] = useState('Personal');
  const [newSubtaskInput, setNewSubtaskInput] = useState('');
  const [newSubtasks, setNewSubtasks] = useState<{ id: string; text: string; done: boolean }[]>([]);

  const [selectedHabit, setSelectedHabit] = useState<HabitItem | null>(null);
  const [showHabitHistory, setShowHabitHistory] = useState(false);
  const [historyTab, setHistoryTab] = useState<'calendar' | 'stats'>('calendar');
  const [showAddHabitModal, setShowAddHabitModal] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState('Mind');
  const [newHabitIcon, setNewHabitIcon] = useState<'plant' | 'run' | 'water' | 'book'>('book');

  const [showResetSetup, setShowResetSetup] = useState(false);
  const [setupBehavior, setSetupBehavior] = useState('Doomscrolling');
  const [setupTargetDays, setSetupTargetDays] = useState(30);
  const [setupWhy, setSetupWhy] = useState("You're doing this for a calmer, happier you.");

  const [showPauseModal, setShowPauseModal] = useState(false);
  const [pauseSeconds, setPauseSeconds] = useState(60);
  const [breathingPhase, setBreathingPhase] = useState<BreathingPhase>('Inhale');
  const [phaseSeconds, setPhaseSeconds] = useState(4);
  const breathAnim = useRef(new Animated.Value(1)).current;

  const [showSlipModal, setShowSlipModal] = useState(false);
  const [slipTrigger, setSlipTrigger] = useState('Stress');
  const [slipNote, setSlipNote] = useState('');

  const todayTasks = useMemo(() => tasks.filter((t) => t.dueDate === 'Today'), [tasks]);
  const completedTodayCount = useMemo(() => todayTasks.filter((t) => t.completed).length, [todayTasks]);
  const totalTodayCount = todayTasks.length;
  const progressRatio = totalTodayCount > 0 ? completedTodayCount / totalTodayCount : 0;

  const filteredTasks = useMemo(() => {
    if (activeFilter === 'today') return tasks.filter((t) => t.dueDate === 'Today');
    if (activeFilter === 'upcoming') return tasks.filter((t) => t.dueDate !== 'Today' && !t.completed);
    if (activeFilter === 'completed') return tasks.filter((t) => t.completed);
    return tasks;
  }, [tasks, activeFilter]);

  const habitConsistency = useMemo(() => {
    if (habits.length === 0) return 78;
    const totalPossible = habits.length * 7;
    const doneCount = habits.reduce((acc, h) => acc + (h.completedToday ? 1 : 0), 0) * 5 + 11;
    return Math.min(100, Math.max(40, Math.round((doneCount / totalPossible) * 100)));
  }, [habits]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (showPauseModal && pauseSeconds > 0) {
      timer = setInterval(() => {
        setPauseSeconds((prev) => Math.max(0, prev - 1));
        setPhaseSeconds((prev) => {
          if (prev <= 1) {
            setBreathingPhase((curr) => {
              if (curr === 'Inhale') return 'Hold';
              if (curr === 'Hold') return 'Exhale';
              return 'Inhale';
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [showPauseModal, pauseSeconds]);

  useEffect(() => {
    if (!showPauseModal) {
      breathAnim.setValue(1);
      return;
    }
    if (breathingPhase === 'Inhale') {
      Animated.timing(breathAnim, {
        toValue: 1.35,
        duration: 4000,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true
      }).start();
    } else if (breathingPhase === 'Exhale') {
      Animated.timing(breathAnim, {
        toValue: 0.95,
        duration: 4000,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true
      }).start();
    }
  }, [breathingPhase, showPauseModal, breathAnim]);

  const handleCreateTask = () => {
    if (!newTaskTitle.trim()) return;
    addTask({
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim() || undefined,
      dueDate: newTaskDueDate,
      reminder: newTaskReminder,
      priority: newTaskPriority,
      list: newTaskCategory,
      completed: false,
      subtasks: newSubtasks
    });
    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskDueDate('Today');
    setNewTaskReminder('None');
    setNewTaskPriority('Medium');
    setNewTaskCategory('Personal');
    setNewSubtasks([]);
    setShowAddTaskModal(false);
  };

  const handleAddSubtask = () => {
    if (!newSubtaskInput.trim()) return;
    setNewSubtasks((prev) => [
      ...prev,
      { id: `st_${Date.now()}`, text: newSubtaskInput.trim(), done: false }
    ]);
    setNewSubtaskInput('');
  };

  const handleCreateHabit = () => {
    if (!newHabitName.trim()) return;
    addHabit({
      name: newHabitName.trim(),
      category: newHabitCategory,
      icon: newHabitIcon,
      frequency: 'Daily',
      schedule: 'Daily',
      reminder: '8:00 PM',
      quote: 'Consistency opens the quiet path forward.'
    });
    setNewHabitName('');
    setShowAddHabitModal(false);
  };

  const handleSaveResetSetup = () => {
    setupReset(setupBehavior, setupTargetDays, setupWhy);
    setShowResetSetup(false);
  };

  const handleRecordSlip = () => {
    recordSlip(slipTrigger, slipNote);
    setSlipNote('');
    setShowSlipModal(false);
  };

  const openPauseTool = () => {
    setPauseSeconds(60);
    setBreathingPhase('Inhale');
    setPhaseSeconds(4);
    setShowPauseModal(true);
  };

  const renderHabitIcon = (iconName: string, size = 18) => {
    if (iconName === 'run') return <Footprints size={size} color={Palette.sunGold} />;
    if (iconName === 'water') return <Droplets size={size} color={Palette.rainBlue} />;
    if (iconName === 'book') return <BookOpen size={size} color={Palette.warmApricot} />;
    return <Sprout size={size} color={Palette.leafGreen} />;
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.headerRow}>
        <View style={styles.headerTitleCol}>
          <Text style={styles.headerEyebrow}>YOUR SPACE TO GET THINGS DONE</Text>
          <Text style={styles.headerTitle}>Tasks</Text>
          <Text style={styles.headerSubtitle}>Everyday Tasks</Text>
        </View>
        <Pressable
          style={styles.settingsButton}
          onPress={() => {}}
          accessibilityLabel="Task Settings"
        >
          <Settings size={sc(20)} color={Palette.obsidianTextMuted} />
        </Pressable>
      </View>

      <View style={styles.sectionCardsRow}>
        <Pressable
          style={[
            styles.sectionCard,
            activeSection === 'todos' && styles.sectionCardActive
          ]}
          onPress={() => setActiveSection('todos')}
        >
          <CheckCircle2
            size={sc(20)}
            color={activeSection === 'todos' ? Palette.warmApricot : Palette.obsidianTextMuted}
            strokeWidth={2}
          />
          <Text
            style={[
              styles.sectionCardTitle,
              activeSection === 'todos' && styles.sectionCardTitleActive
            ]}
          >
            To-dos
          </Text>
          <Text style={styles.sectionCardSubtitle}>One-time</Text>
        </Pressable>

        <Pressable
          style={[
            styles.sectionCard,
            activeSection === 'build' && styles.sectionCardActive
          ]}
          onPress={() => setActiveSection('build')}
        >
          <Sprout
            size={sc(20)}
            color={activeSection === 'build' ? Palette.warmApricot : Palette.obsidianTextMuted}
            strokeWidth={2}
          />
          <Text
            style={[
              styles.sectionCardTitle,
              activeSection === 'build' && styles.sectionCardTitleActive
            ]}
          >
            Build
          </Text>
          <Text style={styles.sectionCardSubtitle}>Habits</Text>
        </Pressable>

        <Pressable
          style={[
            styles.sectionCard,
            activeSection === 'letgo' && styles.sectionCardActive
          ]}
          onPress={() => setActiveSection('letgo')}
        >
          <Flame
            size={sc(20)}
            color={activeSection === 'letgo' ? Palette.warmApricot : Palette.obsidianTextMuted}
            strokeWidth={2}
          />
          <Text
            style={[
              styles.sectionCardTitle,
              activeSection === 'letgo' && styles.sectionCardTitleActive
            ]}
          >
            Let Go
          </Text>
          <Text style={styles.sectionCardSubtitle}>Reset</Text>
        </Pressable>
      </View>

      {activeSection === 'todos' && (
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.progressCard}>
            <View style={styles.progressHeaderRow}>
              <Text style={styles.progressCardTitle}>Your progress today</Text>
              <Text style={styles.progressFraction}>
                {completedTodayCount}/{totalTodayCount}
              </Text>
            </View>
            <View style={styles.progressBarTrack}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${Math.round(progressRatio * 100)}%` }
                ]}
              />
            </View>
            <Text style={styles.progressQuote}>
              A little progress is still progress.
            </Text>
          </View>

          <View style={styles.filterTabsRow}>
            {(['today', 'upcoming', 'completed'] as FilterType[]).map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <Pressable
                  key={tab}
                  style={[styles.filterTabPill, isActive && styles.filterTabPillActive]}
                  onPress={() => setActiveFilter(tab)}
                >
                  <Text
                    style={[
                      styles.filterTabPillText,
                      isActive && styles.filterTabPillTextActive
                    ]}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.taskListContainer}>
            {filteredTasks.length === 0 ? (
              <View style={styles.emptyTasksBox}>
                <Text style={styles.emptyTasksTitle}>No tasks found</Text>
                <Text style={styles.emptyTasksSubtitle}>
                  Add an everyday task when you are ready.
                </Text>
              </View>
            ) : (
              filteredTasks.map((task) => (
                <Pressable
                  key={task.id}
                  style={styles.taskItemRow}
                  onPress={() => toggleTask(task.id)}
                >
                  <Pressable
                    style={styles.checkboxTouch}
                    onPress={() => toggleTask(task.id)}
                  >
                    {task.completed ? (
                      <CheckCircle2
                        size={sc(22)}
                        color={Palette.warmApricot}
                        strokeWidth={2.2}
                      />
                    ) : (
                      <Circle
                        size={sc(22)}
                        color={Palette.obsidianBorder}
                        strokeWidth={1.8}
                      />
                    )}
                  </Pressable>

                  <View style={styles.taskTextCol}>
                    <Text
                      style={[
                        styles.taskItemTitle,
                        task.completed && styles.taskItemTitleCompleted
                      ]}
                    >
                      {task.title}
                    </Text>
                    <View style={styles.taskMetaRow}>
                      <View style={styles.taskCategoryBadge}>
                        <Text style={styles.taskCategoryText}>{task.list}</Text>
                      </View>
                      {task.reminder !== 'None' && (
                        <View style={styles.taskReminderBadge}>
                          <Clock size={sc(11)} color={Palette.obsidianTextMuted} />
                          <Text style={styles.taskReminderText}>{task.reminder}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </Pressable>
              ))
            )}
          </View>

          <View style={styles.todosArtworkContainer}>
            <LanternIllustrationSvg width={sc(240)} height={sc(170)} />
          </View>

          <View style={styles.addActionButtonContainer}>
            <Pressable
              style={styles.addTaskLargeButton}
              onPress={() => setShowAddTaskModal(true)}
            >
              <Text style={styles.addTaskLargeButtonText}>Add Task +</Text>
            </Pressable>
          </View>
        </ScrollView>
      )}

      {activeSection === 'build' && (
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.habitsHeaderRow}>
            <View>
              <Text style={styles.habitsSectionTitle}>My Habits</Text>
              <Text style={styles.habitsSectionSubtitle}>Small steps. Big change.</Text>
            </View>
            <Pressable
              style={styles.habitsAddCircle}
              onPress={() => setShowAddHabitModal(true)}
              accessibilityLabel="Add Habit"
            >
              <Plus size={sc(20)} color={Palette.obsidianText} strokeWidth={2.2} />
            </Pressable>
          </View>

          <View style={styles.habitsListContainer}>
            {habits.map((habit) => (
              <Pressable
                key={habit.id}
                style={styles.habitCard}
                onPress={() => setSelectedHabit(habit)}
              >
                <View style={styles.habitIconBox}>
                  {renderHabitIcon(habit.icon, sc(22))}
                </View>

                <View style={styles.habitInfoCol}>
                  <Text style={styles.habitNameText}>{habit.name}</Text>
                  <Text style={styles.habitMetaText}>
                    {habit.frequency} · {habit.completedToday ? '1/1' : '0/1'} done
                  </Text>
                  <View style={styles.habitProgressBarTrack}>
                    <View
                      style={[
                        styles.habitProgressBarFill,
                        { width: habit.completedToday ? '100%' : '20%' }
                      ]}
                    />
                  </View>
                </View>

                <Pressable
                  style={[
                    styles.habitCheckCircle,
                    habit.completedToday && styles.habitCheckCircleCompleted
                  ]}
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleHabit(habit.id);
                  }}
                >
                  <Check
                    size={sc(16)}
                    color={habit.completedToday ? '#0C0A09' : Palette.obsidianBorder}
                    strokeWidth={2.8}
                  />
                </Pressable>
              </Pressable>
            ))}
          </View>

          <View style={styles.consistencyCard}>
            <View style={styles.consistencyHeaderRow}>
              <Text style={styles.consistencyTitle}>Consistency</Text>
              <View style={styles.consistencyBadge}>
                <Text style={styles.consistencyBadgeText}>{habitConsistency}%</Text>
              </View>
            </View>

            <View style={styles.consistencyBarChart}>
              {[
                { day: 'Mon', h: 65 },
                { day: 'Tue', h: 80 },
                { day: 'Wed', h: 45 },
                { day: 'Thu', h: 90 },
                { day: 'Fri', h: 75 },
                { day: 'Sat', h: 85 },
                { day: 'Sun', h: 60 }
              ].map((item, idx) => (
                <View key={idx} style={styles.consistencyBarCol}>
                  <View style={styles.consistencyBarTrack}>
                    <View
                      style={[
                        styles.consistencyBarFill,
                        { height: `${item.h}%` }
                      ]}
                    />
                  </View>
                  <Text style={styles.consistencyDayLabel}>{item.day}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      )}

      {activeSection === 'letgo' && (
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {reset.active ? (
            <View style={styles.resetActiveView}>
              <View style={styles.resetEmblemContainer}>
                <ButterflyHaloSvg size={sc(160)} />
              </View>

              <Text style={styles.resetPlanTitle}>{reset.targetDays} Day Reset</Text>
              <Text style={styles.resetPlanSubtitle}>No {reset.behavior}</Text>

              <View style={styles.cleanStreakCard}>
                <View style={styles.cleanStreakHeader}>
                  <Flame size={sc(22)} color={Palette.sunGold} />
                  <Text style={styles.cleanStreakLabel}>Clean Streak</Text>
                </View>
                <Text style={styles.cleanStreakDays}>{reset.cleanStreakDays} days</Text>
                <Text style={styles.cleanStreakEncouragement}>You're doing amazing!</Text>
              </View>

              <View style={styles.resetActionsRow}>
                <Pressable
                  style={styles.pauseUrgeButton}
                  onPress={openPauseTool}
                >
                  <Text style={styles.pauseUrgeButtonText}>The Pause</Text>
                </Pressable>

                <Pressable
                  style={styles.slipButton}
                  onPress={() => setShowSlipModal(true)}
                >
                  <Text style={styles.slipButtonText}>Slip Reflection</Text>
                </Pressable>
              </View>

              <Pressable
                style={styles.resetSettingsLink}
                onPress={() => setShowResetSetup(true)}
              >
                <Text style={styles.resetSettingsLinkText}>Reset Goal / Start New Journey</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.letGoSetupView}>
              <View style={styles.letGoHeaderCol}>
                <Text style={styles.letGoTitle}>Let Go</Text>
                <Text style={styles.letGoSubtitle}>Release. Breathe. Grow.</Text>
              </View>

              <View style={styles.letGoArtworkContainer}>
                <JarButterflyIllustrationSvg width={sc(200)} height={sc(170)} />
              </View>

              <Text style={styles.letGoQuestion}>What do you want to let go of?</Text>

              <View style={styles.letGoChipsGrid}>
                {['Doomscrolling', 'Sugar', 'Overthinking', 'Adult content', 'Compulsive checking', 'Other'].map((b) => {
                  const isSelected = setupBehavior === b;
                  return (
                    <Pressable
                      key={b}
                      style={[styles.letGoChip, isSelected && styles.letGoChipSelected]}
                      onPress={() => setSetupBehavior(b)}
                    >
                      <Text
                        style={[
                          styles.letGoChipText,
                          isSelected && styles.letGoChipTextSelected
                        ]}
                      >
                        {b}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                style={styles.setGoalButton}
                onPress={() => setShowResetSetup(true)}
              >
                <Text style={styles.setGoalButtonText}>Set Goal</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      )}

      <Modal
        visible={showAddTaskModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowAddTaskModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalRoot}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.modalHeader, { paddingTop: insets.top + sc(12) }]}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setShowAddTaskModal(false)}
            >
              <ArrowLeft size={sc(22)} color={Palette.obsidianText} />
            </Pressable>
            <Text style={styles.modalTitle}>Add Task</Text>
            <View style={{ width: sc(32) }} />
          </View>

          <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
            <TextInput
              style={styles.taskTitleInput}
              placeholder="Task title..."
              placeholderTextColor={Palette.obsidianTextSubtle}
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              autoFocus
            />

            <TextInput
              style={styles.taskDescInput}
              placeholder="Description (optional)..."
              placeholderTextColor={Palette.obsidianTextSubtle}
              value={newTaskDesc}
              onChangeText={setNewTaskDesc}
              multiline
            />

            <View style={styles.metaSelectorsCard}>
              <View style={styles.metaSelectorRow}>
                <View style={styles.metaSelectorLeft}>
                  <CalendarIcon size={sc(18)} color={Palette.obsidianTextMuted} />
                  <Text style={styles.metaSelectorLabel}>Due Date</Text>
                </View>
                <View style={styles.metaPillRow}>
                  {['Today', 'Upcoming'].map((d) => (
                    <Pressable
                      key={d}
                      style={[styles.metaSmallPill, newTaskDueDate === d && styles.metaSmallPillActive]}
                      onPress={() => setNewTaskDueDate(d)}
                    >
                      <Text
                        style={[
                          styles.metaSmallPillText,
                          newTaskDueDate === d && styles.metaSmallPillTextActive
                        ]}
                      >
                        {d}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.metaSelectorRow}>
                <View style={styles.metaSelectorLeft}>
                  <Bell size={sc(18)} color={Palette.obsidianTextMuted} />
                  <Text style={styles.metaSelectorLabel}>Reminder</Text>
                </View>
                <View style={styles.metaPillRow}>
                  {['None', 'Morning', 'Evening'].map((r) => (
                    <Pressable
                      key={r}
                      style={[styles.metaSmallPill, newTaskReminder === r && styles.metaSmallPillActive]}
                      onPress={() => setNewTaskReminder(r)}
                    >
                      <Text
                        style={[
                          styles.metaSmallPillText,
                          newTaskReminder === r && styles.metaSmallPillTextActive
                        ]}
                      >
                        {r}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.metaSelectorRow}>
                <View style={styles.metaSelectorLeft}>
                  <Flag size={sc(18)} color={Palette.obsidianTextMuted} />
                  <Text style={styles.metaSelectorLabel}>Priority</Text>
                </View>
                <View style={styles.metaPillRow}>
                  {(['Low', 'Medium', 'High'] as const).map((p) => (
                    <Pressable
                      key={p}
                      style={[styles.metaSmallPill, newTaskPriority === p && styles.metaSmallPillActive]}
                      onPress={() => setNewTaskPriority(p)}
                    >
                      <Text
                        style={[
                          styles.metaSmallPillText,
                          newTaskPriority === p && styles.metaSmallPillTextActive
                        ]}
                      >
                        {p}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={[styles.metaSelectorRow, { borderBottomWidth: 0 }]}>
                <View style={styles.metaSelectorLeft}>
                  <Folder size={sc(18)} color={Palette.obsidianTextMuted} />
                  <Text style={styles.metaSelectorLabel}>List</Text>
                </View>
                <View style={styles.metaPillRow}>
                  {['Personal', 'College', 'Wellness', 'Work'].map((l) => (
                    <Pressable
                      key={l}
                      style={[styles.metaSmallPill, newTaskCategory === l && styles.metaSmallPillActive]}
                      onPress={() => setNewTaskCategory(l)}
                    >
                      <Text
                        style={[
                          styles.metaSmallPillText,
                          newTaskCategory === l && styles.metaSmallPillTextActive
                        ]}
                      >
                        {l}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.subtasksCard}>
              <Text style={styles.subtasksHeaderLabel}>Subtasks (optional)</Text>
              {newSubtasks.map((st) => (
                <View key={st.id} style={styles.subtaskItemRow}>
                  <CheckCircle2 size={sc(16)} color={Palette.warmApricot} />
                  <Text style={styles.subtaskItemText}>{st.text}</Text>
                </View>
              ))}

              <View style={styles.addSubtaskRow}>
                <TextInput
                  style={styles.subtaskInput}
                  placeholder="Add subtask..."
                  placeholderTextColor={Palette.obsidianTextSubtle}
                  value={newSubtaskInput}
                  onChangeText={setNewSubtaskInput}
                  onSubmitEditing={handleAddSubtask}
                />
                <Pressable style={styles.addSubtaskPlusBtn} onPress={handleAddSubtask}>
                  <Plus size={sc(18)} color={Palette.obsidianText} />
                </Pressable>
              </View>
            </View>

            <Pressable style={styles.saveTaskButton} onPress={handleCreateTask}>
              <Text style={styles.saveTaskButtonText}>Save Task</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={selectedHabit !== null}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setSelectedHabit(null)}
      >
        {selectedHabit && (
          <View style={[styles.modalRoot, { paddingTop: insets.top + sc(12) }]}>
            <View style={styles.modalHeader}>
              <Pressable
                style={styles.modalCloseButton}
                onPress={() => setSelectedHabit(null)}
              >
                <ArrowLeft size={sc(22)} color={Palette.obsidianText} />
              </Pressable>
              <Text style={styles.modalTitle}>Habit Detail</Text>
              <View style={{ width: sc(32) }} />
            </View>

            <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
              <View style={styles.habitIllustrationWrap}>
                <BookSproutIllustrationSvg width={sc(200)} height={sc(140)} />
              </View>

              <Text style={styles.habitDetailTitle}>{selectedHabit.name}</Text>
              <Text style={styles.habitDetailQuote}>{selectedHabit.quote}</Text>

              <View style={styles.habitStatsGrid}>
                <View style={styles.habitStatBox}>
                  <Flame size={sc(22)} color={Palette.sunGold} />
                  <Text style={styles.habitStatValue}>{selectedHabit.streak} days</Text>
                  <Text style={styles.habitStatLabel}>Streak</Text>
                </View>
                <View style={styles.habitStatBox}>
                  <Trophy size={sc(22)} color={Palette.warmApricot} />
                  <Text style={styles.habitStatValue}>{selectedHabit.totalDays} days</Text>
                  <Text style={styles.habitStatLabel}>Total</Text>
                </View>
              </View>

              <View style={styles.habitDetailSettingsCard}>
                <View style={styles.habitDetailRow}>
                  <View style={styles.metaSelectorLeft}>
                    <CalendarIcon size={sc(18)} color={Palette.obsidianTextMuted} />
                    <Text style={styles.metaSelectorLabel}>Schedule</Text>
                  </View>
                  <View style={styles.chevronMetaRight}>
                    <Text style={styles.chevronMetaText}>{selectedHabit.schedule}</Text>
                    <ChevronRight size={sc(16)} color={Palette.obsidianTextMuted} />
                  </View>
                </View>

                <View style={[styles.habitDetailRow, { borderBottomWidth: 0 }]}>
                  <View style={styles.metaSelectorLeft}>
                    <Bell size={sc(18)} color={Palette.obsidianTextMuted} />
                    <Text style={styles.metaSelectorLabel}>Reminder</Text>
                  </View>
                  <View style={styles.chevronMetaRight}>
                    <Text style={styles.chevronMetaText}>{selectedHabit.reminder}</Text>
                    <ChevronRight size={sc(16)} color={Palette.obsidianTextMuted} />
                  </View>
                </View>
              </View>

              <Pressable
                style={styles.viewHistoryButton}
                onPress={() => setShowHabitHistory(true)}
              >
                <Text style={styles.viewHistoryButtonText}>View History</Text>
              </Pressable>

              <Pressable
                style={styles.pauseHabitButton}
                onPress={() => {
                  toggleHabitPause(selectedHabit.id);
                  setSelectedHabit((prev) => (prev ? { ...prev, paused: !prev.paused } : null));
                }}
              >
                <Text style={styles.pauseHabitButtonText}>
                  {selectedHabit.paused ? 'Resume Habit' : 'Pause Habit'}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        )}
      </Modal>

      <Modal
        visible={showHabitHistory}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowHabitHistory(false)}
      >
        <View style={[styles.modalRoot, { paddingTop: insets.top + sc(12) }]}>
          <View style={styles.modalHeader}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setShowHabitHistory(false)}
            >
              <ArrowLeft size={sc(22)} color={Palette.obsidianText} />
            </Pressable>
            <Text style={styles.modalTitle}>History</Text>
            <View style={{ width: sc(32) }} />
          </View>

          <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
            <View style={styles.historyTabsRow}>
              <Pressable
                style={[
                  styles.historySegmentBtn,
                  historyTab === 'calendar' && styles.historySegmentBtnActive
                ]}
                onPress={() => setHistoryTab('calendar')}
              >
                <Text
                  style={[
                    styles.historySegmentText,
                    historyTab === 'calendar' && styles.historySegmentTextActive
                  ]}
                >
                  Calendar
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.historySegmentBtn,
                  historyTab === 'stats' && styles.historySegmentBtnActive
                ]}
                onPress={() => setHistoryTab('stats')}
              >
                <Text
                  style={[
                    styles.historySegmentText,
                    historyTab === 'stats' && styles.historySegmentTextActive
                  ]}
                >
                  Stats
                </Text>
              </Pressable>
            </View>

            <View style={styles.monthHeaderRow}>
              <ChevronLeft size={sc(18)} color={Palette.obsidianTextMuted} />
              <Text style={styles.monthHeaderText}>November 2025</Text>
              <ChevronRight size={sc(18)} color={Palette.obsidianTextMuted} />
            </View>

            <View style={styles.calendarDayNamesRow}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <Text key={day} style={styles.calendarDayNameText}>
                  {day}
                </Text>
              ))}
            </View>

            <View style={styles.calendarDaysMatrix}>
              {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
                const isChecked = selectedHabit?.historyDays.includes(d);
                return (
                  <View key={d} style={styles.calendarDayCell}>
                    {isChecked ? (
                      <View style={styles.calendarCheckedBadge}>
                        <Check size={sc(14)} color="#0C0A09" strokeWidth={3} />
                      </View>
                    ) : (
                      <Text style={styles.calendarDayNumberText}>{d}</Text>
                    )}
                  </View>
                );
              })}
            </View>

            <View style={styles.historyMonthSummaryCard}>
              <View style={styles.summaryTopRow}>
                <Text style={styles.summaryLabel}>This month</Text>
                <Sprout size={sc(20)} color={Palette.leafGreen} />
              </View>
              <View style={styles.summaryMiddleRow}>
                <Text style={styles.summaryPercent}>85%</Text>
                <Text style={styles.summaryFraction}>26 / 31 days</Text>
              </View>
              <View style={styles.summaryTrack}>
                <View style={[styles.summaryFill, { width: '85%' }]} />
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={showAddHabitModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowAddHabitModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalRoot}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.modalHeader, { paddingTop: insets.top + sc(12) }]}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setShowAddHabitModal(false)}
            >
              <ArrowLeft size={sc(22)} color={Palette.obsidianText} />
            </Pressable>
            <Text style={styles.modalTitle}>New Habit</Text>
            <View style={{ width: sc(32) }} />
          </View>

          <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
            <TextInput
              style={styles.taskTitleInput}
              placeholder="Habit name (e.g. Meditate 10 mins)..."
              placeholderTextColor={Palette.obsidianTextSubtle}
              value={newHabitName}
              onChangeText={setNewHabitName}
              autoFocus
            />

            <View style={styles.metaSelectorsCard}>
              <View style={styles.metaSelectorRow}>
                <Text style={styles.metaSelectorLabel}>Category</Text>
                <View style={styles.metaPillRow}>
                  {['Mind', 'Body', 'Wellness', 'Growth'].map((c) => (
                    <Pressable
                      key={c}
                      style={[styles.metaSmallPill, newHabitCategory === c && styles.metaSmallPillActive]}
                      onPress={() => setNewHabitCategory(c)}
                    >
                      <Text
                        style={[
                          styles.metaSmallPillText,
                          newHabitCategory === c && styles.metaSmallPillTextActive
                        ]}
                      >
                        {c}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={[styles.metaSelectorRow, { borderBottomWidth: 0 }]}>
                <Text style={styles.metaSelectorLabel}>Icon</Text>
                <View style={styles.metaPillRow}>
                  {(['book', 'plant', 'run', 'water'] as const).map((ic) => (
                    <Pressable
                      key={ic}
                      style={[styles.metaSmallPill, newHabitIcon === ic && styles.metaSmallPillActive]}
                      onPress={() => setNewHabitIcon(ic)}
                    >
                      {renderHabitIcon(ic, sc(14))}
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            <Pressable style={styles.saveTaskButton} onPress={handleCreateHabit}>
              <Text style={styles.saveTaskButtonText}>Save Habit</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={showPauseModal}
        animationType="fade"
        transparent={false}
        onRequestClose={() => setShowPauseModal(false)}
      >
        <View style={[styles.pauseModalRoot, { paddingTop: insets.top + sc(16) }]}>
          <View style={styles.pauseTopBar}>
            <View style={{ width: sc(36) }} />
            <Text style={styles.pauseTopTitle}>The Pause</Text>
            <Pressable
              style={styles.pauseCloseBtn}
              onPress={() => setShowPauseModal(false)}
            >
              <X size={sc(22)} color={Palette.obsidianText} />
            </Pressable>
          </View>

          <Text style={styles.pauseSubHeader}>It's just an urge. Not a decision.</Text>

          <View style={styles.whyAnchorCard}>
            <Text style={styles.whyAnchorQuote}>"{reset.whyIStarted}"</Text>
          </View>

          <View style={styles.breathingCenterWrap}>
            <Animated.View
              style={[
                styles.breathingOuterCircle,
                { transform: [{ scale: breathAnim }] }
              ]}
            >
              <View style={styles.breathingInnerCircle}>
                <Text style={styles.breathingPhaseText}>{breathingPhase}</Text>
                <Text style={styles.breathingSecondsText}>{phaseSeconds}s</Text>
              </View>
            </Animated.View>
          </View>

          <Text style={styles.breathingGuidance}>
            {breathingPhase === 'Inhale'
              ? 'Breathe in slowly through your nose...'
              : breathingPhase === 'Hold'
              ? 'Notice the stillness within...'
              : 'Release slowly through your mouth...'}
          </Text>

          <View style={styles.waterReminderCard}>
            <Droplets size={sc(18)} color={Palette.rainBlue} />
            <Text style={styles.waterReminderText}>
              Drink a glass of water. Urges peak and pass within 3-5 minutes.
            </Text>
          </View>

          <View style={styles.pauseBottomRow}>
            <Text style={styles.pauseTimerCounter}>
              {Math.floor(pauseSeconds / 60)}:
              {(pauseSeconds % 60).toString().padStart(2, '0')}
            </Text>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showSlipModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowSlipModal(false)}
      >
        <View style={[styles.modalRoot, { paddingTop: insets.top + sc(16) }]}>
          <View style={styles.modalHeader}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setShowSlipModal(false)}
            >
              <ArrowLeft size={sc(22)} color={Palette.obsidianText} />
            </Pressable>
            <Text style={styles.modalTitle}>Slip Reflection</Text>
            <View style={{ width: sc(32) }} />
          </View>

          <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
            <View style={styles.slipHeartWrap}>
              <SoftHeartSvg size={sc(90)} />
            </View>

            <Text style={styles.slipHeroTitle}>It's okay. You slipped.</Text>
            <Text style={styles.slipTriggerQuestion}>What triggered this?</Text>

            <View style={styles.slipChipsRow}>
              {['Stress', 'Boredom', 'Social Media', 'Tiredness', 'Loneliness', 'Other'].map((t) => {
                const isSelected = slipTrigger === t;
                return (
                  <Pressable
                    key={t}
                    style={[styles.slipTriggerChip, isSelected && styles.slipTriggerChipActive]}
                    onPress={() => setSlipTrigger(t)}
                  >
                    <Text
                      style={[
                        styles.slipTriggerChipText,
                        isSelected && styles.slipTriggerChipTextActive
                      ]}
                    >
                      {t}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              style={styles.slipReflectionInput}
              placeholder="What can we learn from this moment? (optional)..."
              placeholderTextColor={Palette.obsidianTextSubtle}
              value={slipNote}
              onChangeText={setSlipNote}
              multiline
            />

            <View style={styles.slipReassuranceBox}>
              <Text style={styles.slipReassuranceText}>
                Past days stayed strong. Your progress is not erased. Take a deep breath and take the next step forward.
              </Text>
            </View>

            <Pressable style={styles.saveTaskButton} onPress={handleRecordSlip}>
              <Text style={styles.saveTaskButtonText}>Continue</Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={showResetSetup}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowResetSetup(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalRoot}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.modalHeader, { paddingTop: insets.top + sc(16) }]}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setShowResetSetup(false)}
            >
              <ArrowLeft size={sc(22)} color={Palette.obsidianText} />
            </Pressable>
            <Text style={styles.modalTitle}>Set Reset Goal</Text>
            <View style={{ width: sc(32) }} />
          </View>

          <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
            <Text style={styles.setupLabel}>Behavior to Release</Text>
            <TextInput
              style={styles.taskTitleInput}
              value={setupBehavior}
              onChangeText={setSetupBehavior}
              placeholder="e.g. Doomscrolling, Sugar..."
              placeholderTextColor={Palette.obsidianTextSubtle}
            />

            <Text style={styles.setupLabel}>Target Duration</Text>
            <View style={styles.durationPillsRow}>
              {[14, 30, 60, 90].map((d) => (
                <Pressable
                  key={d}
                  style={[styles.durationPill, setupTargetDays === d && styles.durationPillActive]}
                  onPress={() => setSetupTargetDays(d)}
                >
                  <Text
                    style={[
                      styles.durationPillText,
                      setupTargetDays === d && styles.durationPillTextActive
                    ]}
                  >
                    {d} Days
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.setupLabel}>Why am I doing this? (Anchor Note)</Text>
            <TextInput
              style={styles.setupWhyInput}
              value={setupWhy}
              onChangeText={setSetupWhy}
              placeholder="Your personal emotional reason to stay strong..."
              placeholderTextColor={Palette.obsidianTextSubtle}
              multiline
            />

            <Pressable style={styles.saveTaskButton} onPress={handleSaveResetSetup}>
              <Text style={styles.saveTaskButtonText}>Begin Reset</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const makeStyles = (sc: (n: number) => number, fs: (n: number) => number) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: Palette.obsidianBg
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: sc(20),
      paddingTop: sc(14),
      paddingBottom: sc(12)
    },
    headerTitleCol: {
      flex: 1
    },
    headerEyebrow: {
      ...font('mono', '500'),
      fontSize: fs(10),
      letterSpacing: 1.2,
      color: Palette.obsidianTextMuted,
      marginBottom: sc(4)
    },
    headerTitle: {
      ...font('serif', '600'),
      fontSize: fs(28),
      color: Palette.obsidianText,
      lineHeight: fs(34)
    },
    headerSubtitle: {
      ...font('sans', '400'),
      fontSize: fs(14),
      color: Palette.obsidianTextMuted,
      marginTop: sc(2)
    },
    settingsButton: {
      width: sc(36),
      height: sc(36),
      borderRadius: sc(18),
      backgroundColor: Palette.obsidianSurface,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    sectionCardsRow: {
      flexDirection: 'row',
      paddingHorizontal: sc(20),
      gap: sc(10),
      marginBottom: sc(14)
    },
    sectionCard: {
      flex: 1,
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      paddingVertical: sc(12),
      paddingHorizontal: sc(10),
      alignItems: 'center',
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    sectionCardActive: {
      backgroundColor: Palette.obsidianSurfaceElevated,
      borderColor: Palette.warmApricot
    },
    sectionCardTitle: {
      ...font('sans', '600'),
      fontSize: fs(13),
      color: Palette.obsidianTextMuted,
      marginTop: sc(6)
    },
    sectionCardTitleActive: {
      color: Palette.obsidianText
    },
    sectionCardSubtitle: {
      ...font('mono', '400'),
      fontSize: fs(10),
      color: Palette.obsidianTextSubtle,
      marginTop: sc(2)
    },
    scrollArea: {
      flex: 1
    },
    scrollContent: {
      paddingHorizontal: sc(20),
      paddingBottom: sc(100)
    },
    progressCard: {
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.lg,
      padding: sc(16),
      borderWidth: 1,
      borderColor: Palette.obsidianBorder,
      marginBottom: sc(16)
    },
    progressHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: sc(10)
    },
    progressCardTitle: {
      ...font('sans', '500'),
      fontSize: fs(14),
      color: Palette.obsidianText
    },
    progressFraction: {
      ...font('mono', '600'),
      fontSize: fs(14),
      color: Palette.warmApricot
    },
    progressBarTrack: {
      height: sc(6),
      backgroundColor: Palette.obsidianSurfaceSubtle,
      borderRadius: sc(3),
      overflow: 'hidden',
      marginBottom: sc(10)
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: Palette.warmApricot,
      borderRadius: sc(3)
    },
    progressQuote: {
      ...font('serif', '400'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted,
      fontStyle: 'italic'
    },
    filterTabsRow: {
      flexDirection: 'row',
      gap: sc(8),
      marginBottom: sc(14)
    },
    filterTabPill: {
      paddingHorizontal: sc(16),
      paddingVertical: sc(8),
      borderRadius: Radius.full,
      backgroundColor: Palette.obsidianSurface,
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    filterTabPillActive: {
      backgroundColor: '#FAF5EE',
      borderColor: '#FAF5EE'
    },
    filterTabPillText: {
      ...font('sans', '500'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted
    },
    filterTabPillTextActive: {
      color: '#0C0A09',
      fontWeight: '600'
    },
    taskListContainer: {
      gap: sc(10),
      marginBottom: sc(18)
    },
    emptyTasksBox: {
      paddingVertical: sc(32),
      alignItems: 'center'
    },
    emptyTasksTitle: {
      ...font('serif', '500'),
      fontSize: fs(16),
      color: Palette.obsidianText
    },
    emptyTasksSubtitle: {
      ...font('sans', '400'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted,
      marginTop: sc(4)
    },
    taskItemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      padding: sc(14),
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    checkboxTouch: {
      paddingRight: sc(12)
    },
    taskTextCol: {
      flex: 1
    },
    taskItemTitle: {
      ...font('sans', '500'),
      fontSize: fs(14),
      color: Palette.obsidianText,
      lineHeight: fs(18)
    },
    taskItemTitleCompleted: {
      textDecorationLine: 'line-through',
      color: Palette.obsidianTextSubtle
    },
    taskMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sc(8),
      marginTop: sc(6)
    },
    taskCategoryBadge: {
      backgroundColor: Palette.obsidianSurfaceSubtle,
      paddingHorizontal: sc(8),
      paddingVertical: sc(2),
      borderRadius: sc(4)
    },
    taskCategoryText: {
      ...font('mono', '400'),
      fontSize: fs(10),
      color: Palette.obsidianTextMuted
    },
    taskReminderBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sc(4)
    },
    taskReminderText: {
      ...font('sans', '400'),
      fontSize: fs(11),
      color: Palette.obsidianTextMuted
    },
    todosArtworkContainer: {
      alignItems: 'center',
      marginVertical: sc(14)
    },
    addActionButtonContainer: {
      alignItems: 'center',
      marginTop: sc(10),
      marginBottom: sc(20)
    },
    addTaskLargeButton: {
      backgroundColor: '#FAF5EE',
      borderRadius: Radius.full,
      paddingHorizontal: sc(24),
      paddingVertical: sc(12)
    },
    addTaskLargeButtonText: {
      ...font('sans', '600'),
      fontSize: fs(13),
      color: '#0C0A09'
    },
    habitsHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: sc(16)
    },
    habitsSectionTitle: {
      ...font('serif', '600'),
      fontSize: fs(20),
      color: Palette.obsidianText
    },
    habitsSectionSubtitle: {
      ...font('sans', '400'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted,
      marginTop: sc(2)
    },
    habitsAddCircle: {
      width: sc(36),
      height: sc(36),
      borderRadius: sc(18),
      backgroundColor: Palette.obsidianSurface,
      borderWidth: 1,
      borderColor: Palette.obsidianBorder,
      alignItems: 'center',
      justifyContent: 'center'
    },
    habitsListContainer: {
      gap: sc(10),
      marginBottom: sc(20)
    },
    habitCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      padding: sc(14),
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    habitIconBox: {
      width: sc(40),
      height: sc(40),
      borderRadius: Radius.sm,
      backgroundColor: Palette.obsidianSurfaceSubtle,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: sc(12)
    },
    habitInfoCol: {
      flex: 1
    },
    habitNameText: {
      ...font('sans', '600'),
      fontSize: fs(14),
      color: Palette.obsidianText
    },
    habitMetaText: {
      ...font('mono', '400'),
      fontSize: fs(11),
      color: Palette.obsidianTextMuted,
      marginTop: sc(2),
      marginBottom: sc(6)
    },
    habitProgressBarTrack: {
      height: sc(4),
      backgroundColor: Palette.obsidianSurfaceSubtle,
      borderRadius: sc(2),
      overflow: 'hidden',
      width: '90%'
    },
    habitProgressBarFill: {
      height: '100%',
      backgroundColor: Palette.warmApricot,
      borderRadius: sc(2)
    },
    habitCheckCircle: {
      width: sc(28),
      height: sc(28),
      borderRadius: sc(14),
      borderWidth: 1.5,
      borderColor: Palette.obsidianBorder,
      alignItems: 'center',
      justifyContent: 'center'
    },
    habitCheckCircleCompleted: {
      backgroundColor: '#FAF5EE',
      borderColor: '#FAF5EE'
    },
    consistencyCard: {
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.lg,
      padding: sc(16),
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    consistencyHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: sc(16)
    },
    consistencyTitle: {
      ...font('sans', '600'),
      fontSize: fs(14),
      color: Palette.obsidianText
    },
    consistencyBadge: {
      backgroundColor: Palette.obsidianSurfaceSubtle,
      paddingHorizontal: sc(8),
      paddingVertical: sc(2),
      borderRadius: sc(4)
    },
    consistencyBadgeText: {
      ...font('mono', '600'),
      fontSize: fs(12),
      color: Palette.warmApricot
    },
    consistencyBarChart: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      height: sc(90),
      paddingTop: sc(10)
    },
    consistencyBarCol: {
      flex: 1,
      alignItems: 'center',
      height: '100%',
      justifyContent: 'flex-end'
    },
    consistencyBarTrack: {
      width: sc(14),
      height: sc(60),
      backgroundColor: Palette.obsidianSurfaceSubtle,
      borderRadius: sc(4),
      justifyContent: 'flex-end',
      overflow: 'hidden'
    },
    consistencyBarFill: {
      width: '100%',
      backgroundColor: Palette.warmApricot,
      borderRadius: sc(4)
    },
    consistencyDayLabel: {
      ...font('mono', '400'),
      fontSize: fs(10),
      color: Palette.obsidianTextMuted,
      marginTop: sc(6)
    },
    resetActiveView: {
      alignItems: 'center',
      paddingVertical: sc(10)
    },
    resetEmblemContainer: {
      alignItems: 'center',
      marginBottom: sc(14)
    },
    resetPlanTitle: {
      ...font('serif', '600'),
      fontSize: fs(24),
      color: Palette.obsidianText
    },
    resetPlanSubtitle: {
      ...font('sans', '400'),
      fontSize: fs(14),
      color: Palette.obsidianTextMuted,
      marginTop: sc(2),
      marginBottom: sc(18)
    },
    cleanStreakCard: {
      width: '100%',
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.lg,
      padding: sc(20),
      alignItems: 'center',
      borderWidth: 1,
      borderColor: Palette.obsidianBorder,
      marginBottom: sc(20)
    },
    cleanStreakHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sc(6),
      marginBottom: sc(6)
    },
    cleanStreakLabel: {
      ...font('sans', '500'),
      fontSize: fs(13),
      color: Palette.obsidianTextMuted
    },
    cleanStreakDays: {
      ...font('serif', '700'),
      fontSize: fs(34),
      color: Palette.obsidianText,
      marginVertical: sc(4)
    },
    cleanStreakEncouragement: {
      ...font('serif', '400'),
      fontSize: fs(12),
      color: Palette.warmApricot,
      fontStyle: 'italic'
    },
    resetActionsRow: {
      width: '100%',
      flexDirection: 'row',
      gap: sc(12),
      marginBottom: sc(16)
    },
    pauseUrgeButton: {
      flex: 1,
      backgroundColor: '#FAF5EE',
      borderRadius: Radius.md,
      paddingVertical: sc(14),
      alignItems: 'center'
    },
    pauseUrgeButtonText: {
      ...font('sans', '600'),
      fontSize: fs(14),
      color: '#0C0A09'
    },
    slipButton: {
      flex: 1,
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      paddingVertical: sc(14),
      alignItems: 'center',
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    slipButtonText: {
      ...font('sans', '500'),
      fontSize: fs(14),
      color: Palette.obsidianTextMuted
    },
    resetSettingsLink: {
      paddingVertical: sc(8)
    },
    resetSettingsLinkText: {
      ...font('sans', '400'),
      fontSize: fs(12),
      color: Palette.obsidianTextSubtle,
      textDecorationLine: 'underline'
    },
    letGoSetupView: {
      paddingVertical: sc(10)
    },
    letGoHeaderCol: {
      marginBottom: sc(12)
    },
    letGoTitle: {
      ...font('serif', '600'),
      fontSize: fs(24),
      color: Palette.obsidianText
    },
    letGoSubtitle: {
      ...font('sans', '400'),
      fontSize: fs(13),
      color: Palette.obsidianTextMuted,
      marginTop: sc(2)
    },
    letGoArtworkContainer: {
      alignItems: 'center',
      marginVertical: sc(14)
    },
    letGoQuestion: {
      ...font('serif', '500'),
      fontSize: fs(16),
      color: Palette.obsidianText,
      marginBottom: sc(14)
    },
    letGoChipsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: sc(8),
      marginBottom: sc(24)
    },
    letGoChip: {
      paddingHorizontal: sc(14),
      paddingVertical: sc(8),
      borderRadius: Radius.full,
      backgroundColor: Palette.obsidianSurface,
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    letGoChipSelected: {
      backgroundColor: '#FAF5EE',
      borderColor: '#FAF5EE'
    },
    letGoChipText: {
      ...font('sans', '400'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted
    },
    letGoChipTextSelected: {
      color: '#0C0A09',
      fontWeight: '600'
    },
    setGoalButton: {
      backgroundColor: '#FAF5EE',
      borderRadius: Radius.md,
      paddingVertical: sc(14),
      alignItems: 'center'
    },
    setGoalButtonText: {
      ...font('sans', '600'),
      fontSize: fs(14),
      color: '#0C0A09'
    },
    modalRoot: {
      flex: 1,
      backgroundColor: Palette.obsidianBg
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: sc(20),
      paddingBottom: sc(14)
    },
    modalCloseButton: {
      padding: sc(4)
    },
    modalTitle: {
      ...font('serif', '600'),
      fontSize: fs(18),
      color: Palette.obsidianText
    },
    modalScroll: {
      flex: 1
    },
    modalContent: {
      paddingHorizontal: sc(20),
      paddingBottom: sc(60)
    },
    taskTitleInput: {
      ...font('serif', '500'),
      fontSize: fs(18),
      color: Palette.obsidianText,
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      padding: sc(14),
      borderWidth: 1,
      borderColor: Palette.obsidianBorder,
      marginBottom: sc(12)
    },
    taskDescInput: {
      ...font('sans', '400'),
      fontSize: fs(14),
      color: Palette.obsidianText,
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      padding: sc(14),
      borderWidth: 1,
      borderColor: Palette.obsidianBorder,
      minHeight: sc(80),
      textAlignVertical: 'top',
      marginBottom: sc(16)
    },
    metaSelectorsCard: {
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: Palette.obsidianBorder,
      marginBottom: sc(16),
      overflow: 'hidden'
    },
    metaSelectorRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: sc(12),
      borderBottomWidth: 1,
      borderBottomColor: Palette.obsidianBorderSubtle
    },
    metaSelectorLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sc(8)
    },
    metaSelectorLabel: {
      ...font('sans', '500'),
      fontSize: fs(13),
      color: Palette.obsidianTextMuted
    },
    metaPillRow: {
      flexDirection: 'row',
      gap: sc(6)
    },
    metaSmallPill: {
      paddingHorizontal: sc(10),
      paddingVertical: sc(4),
      borderRadius: Radius.full,
      backgroundColor: Palette.obsidianSurfaceSubtle,
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    metaSmallPillActive: {
      backgroundColor: '#FAF5EE',
      borderColor: '#FAF5EE'
    },
    metaSmallPillText: {
      ...font('sans', '400'),
      fontSize: fs(11),
      color: Palette.obsidianTextMuted
    },
    metaSmallPillTextActive: {
      color: '#0C0A09',
      fontWeight: '600'
    },
    subtasksCard: {
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      padding: sc(14),
      borderWidth: 1,
      borderColor: Palette.obsidianBorder,
      marginBottom: sc(20)
    },
    subtasksHeaderLabel: {
      ...font('sans', '500'),
      fontSize: fs(13),
      color: Palette.obsidianTextMuted,
      marginBottom: sc(10)
    },
    subtaskItemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sc(8),
      marginBottom: sc(8)
    },
    subtaskItemText: {
      ...font('sans', '400'),
      fontSize: fs(13),
      color: Palette.obsidianText
    },
    addSubtaskRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sc(8),
      marginTop: sc(6)
    },
    subtaskInput: {
      flex: 1,
      ...font('sans', '400'),
      fontSize: fs(13),
      color: Palette.obsidianText,
      backgroundColor: Palette.obsidianSurfaceSubtle,
      borderRadius: Radius.sm,
      paddingHorizontal: sc(12),
      paddingVertical: sc(8)
    },
    addSubtaskPlusBtn: {
      width: sc(34),
      height: sc(34),
      borderRadius: Radius.sm,
      backgroundColor: Palette.obsidianSurfaceElevated,
      alignItems: 'center',
      justifyContent: 'center'
    },
    saveTaskButton: {
      backgroundColor: '#FAF5EE',
      borderRadius: Radius.md,
      paddingVertical: sc(14),
      alignItems: 'center'
    },
    saveTaskButtonText: {
      ...font('sans', '600'),
      fontSize: fs(14),
      color: '#0C0A09'
    },
    habitIllustrationWrap: {
      alignItems: 'center',
      marginVertical: sc(12)
    },
    habitDetailTitle: {
      ...font('serif', '600'),
      fontSize: fs(24),
      color: Palette.obsidianText,
      textAlign: 'center'
    },
    habitDetailQuote: {
      ...font('serif', '400'),
      fontSize: fs(13),
      color: Palette.obsidianTextMuted,
      textAlign: 'center',
      fontStyle: 'italic',
      marginTop: sc(4),
      marginBottom: sc(18)
    },
    habitStatsGrid: {
      flexDirection: 'row',
      gap: sc(12),
      marginBottom: sc(18)
    },
    habitStatBox: {
      flex: 1,
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      padding: sc(16),
      alignItems: 'center',
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    habitStatValue: {
      ...font('serif', '700'),
      fontSize: fs(20),
      color: Palette.obsidianText,
      marginVertical: sc(4)
    },
    habitStatLabel: {
      ...font('mono', '400'),
      fontSize: fs(11),
      color: Palette.obsidianTextMuted
    },
    habitDetailSettingsCard: {
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: Palette.obsidianBorder,
      marginBottom: sc(16)
    },
    habitDetailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: sc(14),
      borderBottomWidth: 1,
      borderBottomColor: Palette.obsidianBorderSubtle
    },
    chevronMetaRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sc(6)
    },
    chevronMetaText: {
      ...font('sans', '400'),
      fontSize: fs(13),
      color: Palette.obsidianTextMuted
    },
    viewHistoryButton: {
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      paddingVertical: sc(14),
      alignItems: 'center',
      borderWidth: 1,
      borderColor: Palette.obsidianBorder,
      marginBottom: sc(10)
    },
    viewHistoryButtonText: {
      ...font('sans', '600'),
      fontSize: fs(14),
      color: Palette.obsidianText
    },
    pauseHabitButton: {
      backgroundColor: '#FAF5EE',
      borderRadius: Radius.md,
      paddingVertical: sc(14),
      alignItems: 'center'
    },
    pauseHabitButtonText: {
      ...font('sans', '600'),
      fontSize: fs(14),
      color: '#0C0A09'
    },
    historyTabsRow: {
      flexDirection: 'row',
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.full,
      padding: sc(4),
      marginBottom: sc(18)
    },
    historySegmentBtn: {
      flex: 1,
      paddingVertical: sc(8),
      borderRadius: Radius.full,
      alignItems: 'center'
    },
    historySegmentBtnActive: {
      backgroundColor: '#FAF5EE'
    },
    historySegmentText: {
      ...font('sans', '500'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted
    },
    historySegmentTextActive: {
      color: '#0C0A09',
      fontWeight: '600'
    },
    monthHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: sc(14)
    },
    monthHeaderText: {
      ...font('serif', '600'),
      fontSize: fs(16),
      color: Palette.obsidianText
    },
    calendarDayNamesRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: sc(8)
    },
    calendarDayNameText: {
      width: '14.28%',
      textAlign: 'center',
      ...font('mono', '500'),
      fontSize: fs(11),
      color: Palette.obsidianTextSubtle
    },
    calendarDaysMatrix: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: sc(20)
    },
    calendarDayCell: {
      width: '14.28%',
      height: sc(40),
      alignItems: 'center',
      justifyContent: 'center'
    },
    calendarCheckedBadge: {
      width: sc(28),
      height: sc(28),
      borderRadius: sc(14),
      backgroundColor: '#FAF5EE',
      alignItems: 'center',
      justifyContent: 'center'
    },
    calendarDayNumberText: {
      ...font('mono', '400'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted
    },
    historyMonthSummaryCard: {
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.lg,
      padding: sc(16),
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    summaryTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: sc(6)
    },
    summaryLabel: {
      ...font('sans', '500'),
      fontSize: fs(13),
      color: Palette.obsidianTextMuted
    },
    summaryMiddleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: sc(10)
    },
    summaryPercent: {
      ...font('serif', '700'),
      fontSize: fs(24),
      color: Palette.obsidianText
    },
    summaryFraction: {
      ...font('mono', '400'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted
    },
    summaryTrack: {
      height: sc(6),
      backgroundColor: Palette.obsidianSurfaceSubtle,
      borderRadius: sc(3),
      overflow: 'hidden'
    },
    summaryFill: {
      height: '100%',
      backgroundColor: Palette.leafGreen,
      borderRadius: sc(3)
    },
    pauseModalRoot: {
      flex: 1,
      backgroundColor: '#090807',
      paddingHorizontal: sc(24)
    },
    pauseTopBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: sc(16)
    },
    pauseTopTitle: {
      ...font('serif', '600'),
      fontSize: fs(18),
      color: Palette.obsidianText
    },
    pauseCloseBtn: {
      width: sc(36),
      height: sc(36),
      borderRadius: sc(18),
      backgroundColor: 'rgba(255,255,255,0.06)',
      alignItems: 'center',
      justifyContent: 'center'
    },
    pauseSubHeader: {
      ...font('sans', '400'),
      fontSize: fs(14),
      color: Palette.obsidianTextMuted,
      textAlign: 'center',
      marginBottom: sc(16)
    },
    whyAnchorCard: {
      backgroundColor: 'rgba(212, 163, 115, 0.08)',
      borderRadius: Radius.md,
      padding: sc(14),
      borderWidth: 1,
      borderColor: 'rgba(212, 163, 115, 0.2)',
      marginBottom: sc(24)
    },
    whyAnchorQuote: {
      ...font('serif', '400'),
      fontSize: fs(14),
      color: Palette.warmApricot,
      textAlign: 'center',
      fontStyle: 'italic',
      lineHeight: fs(20)
    },
    breathingCenterWrap: {
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: sc(24),
      height: sc(220)
    },
    breathingOuterCircle: {
      width: sc(190),
      height: sc(190),
      borderRadius: sc(95),
      borderWidth: 3,
      borderColor: '#64B5F6',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(100, 181, 246, 0.06)'
    },
    breathingInnerCircle: {
      alignItems: 'center',
      justifyContent: 'center'
    },
    breathingPhaseText: {
      ...font('serif', '600'),
      fontSize: fs(22),
      color: Palette.obsidianText
    },
    breathingSecondsText: {
      ...font('mono', '500'),
      fontSize: fs(18),
      color: '#64B5F6',
      marginTop: sc(4)
    },
    breathingGuidance: {
      ...font('sans', '400'),
      fontSize: fs(13),
      color: Palette.obsidianTextMuted,
      textAlign: 'center',
      marginBottom: sc(20)
    },
    waterReminderCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sc(10),
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      padding: sc(12),
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    waterReminderText: {
      flex: 1,
      ...font('sans', '400'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted,
      lineHeight: fs(16)
    },
    pauseBottomRow: {
      alignItems: 'center',
      marginTop: sc(24)
    },
    pauseTimerCounter: {
      ...font('mono', '600'),
      fontSize: fs(20),
      color: Palette.obsidianTextMuted
    },
    slipHeartWrap: {
      alignItems: 'center',
      marginVertical: sc(14)
    },
    slipHeroTitle: {
      ...font('serif', '600'),
      fontSize: fs(22),
      color: Palette.obsidianText,
      textAlign: 'center'
    },
    slipTriggerQuestion: {
      ...font('sans', '500'),
      fontSize: fs(14),
      color: Palette.obsidianTextMuted,
      textAlign: 'center',
      marginTop: sc(6),
      marginBottom: sc(14)
    },
    slipChipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: sc(8),
      marginBottom: sc(16)
    },
    slipTriggerChip: {
      paddingHorizontal: sc(14),
      paddingVertical: sc(8),
      borderRadius: Radius.full,
      backgroundColor: Palette.obsidianSurface,
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    slipTriggerChipActive: {
      backgroundColor: '#FAF5EE',
      borderColor: '#FAF5EE'
    },
    slipTriggerChipText: {
      ...font('sans', '400'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted
    },
    slipTriggerChipTextActive: {
      color: '#0C0A09',
      fontWeight: '600'
    },
    slipReflectionInput: {
      ...font('sans', '400'),
      fontSize: fs(13),
      color: Palette.obsidianText,
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      padding: sc(12),
      borderWidth: 1,
      borderColor: Palette.obsidianBorder,
      minHeight: sc(70),
      textAlignVertical: 'top',
      marginBottom: sc(14)
    },
    slipReassuranceBox: {
      backgroundColor: Palette.obsidianSurfaceSubtle,
      borderRadius: Radius.md,
      padding: sc(12),
      marginBottom: sc(18)
    },
    slipReassuranceText: {
      ...font('serif', '400'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted,
      fontStyle: 'italic',
      lineHeight: fs(18),
      textAlign: 'center'
    },
    setupLabel: {
      ...font('sans', '500'),
      fontSize: fs(13),
      color: Palette.obsidianTextMuted,
      marginBottom: sc(8),
      marginTop: sc(10)
    },
    durationPillsRow: {
      flexDirection: 'row',
      gap: sc(8),
      marginBottom: sc(14)
    },
    durationPill: {
      flex: 1,
      paddingVertical: sc(10),
      borderRadius: Radius.md,
      backgroundColor: Palette.obsidianSurface,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: Palette.obsidianBorder
    },
    durationPillActive: {
      backgroundColor: '#FAF5EE',
      borderColor: '#FAF5EE'
    },
    durationPillText: {
      ...font('mono', '500'),
      fontSize: fs(12),
      color: Palette.obsidianTextMuted
    },
    durationPillTextActive: {
      color: '#0C0A09',
      fontWeight: '600'
    },
    setupWhyInput: {
      ...font('serif', '400'),
      fontSize: fs(14),
      color: Palette.obsidianText,
      backgroundColor: Palette.obsidianSurface,
      borderRadius: Radius.md,
      padding: sc(14),
      borderWidth: 1,
      borderColor: Palette.obsidianBorder,
      minHeight: sc(90),
      textAlignVertical: 'top',
      marginBottom: sc(20)
    }
  });
