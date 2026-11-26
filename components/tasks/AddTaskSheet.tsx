import React, { useReducer } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  TextInput
} from 'react-native';
import {
  Calendar as CalendarIcon,
  Clock,
  Folder,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Bell,
  Circle,
  X
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';
import { PullableBottomSheet } from '@/components/PullableBottomSheet';
import { TimePickerInline } from '@/components/tasks/TimePickerInline';
import {
  formatLocalDate,
  resolveDueDateToIso,
  getCalendarMatrix,
  MONTH_NAMES_FULL
} from '@/utils/date';

export interface TaskDraftState {
  title: string;
  description: string;
  dueDate: 'Today' | 'Tomorrow' | 'Upcoming' | 'This Weekend';
  exactDate: string;
  showCalendarPicker: boolean;
  calendarYear: number;
  calendarMonth: number;
  time: string;
  showTimePicker: boolean;
  category: string;
  showListPicker: boolean;
  reminder: string;
  subtaskInput: string;
  subtasks: { id: string; text: string; done: boolean }[];
  showMoreAddFields: boolean;
}

export type TaskDraftAction =
  | { type: 'SET_TITLE'; value: string }
  | { type: 'SET_DESCRIPTION'; value: string }
  | { type: 'SET_DUE_DATE'; value: 'Today' | 'Tomorrow' | 'Upcoming' | 'This Weekend' }
  | { type: 'SET_EXACT_DATE'; value: string }
  | { type: 'TOGGLE_CALENDAR' }
  | { type: 'SET_CALENDAR_MONTH'; year: number; month: number }
  | { type: 'SET_TIME'; value: string }
  | { type: 'TOGGLE_TIME_PICKER' }
  | { type: 'SET_CATEGORY'; value: string }
  | { type: 'TOGGLE_LIST_PICKER' }
  | { type: 'SET_REMINDER'; value: string }
  | { type: 'SET_SUBTASK_INPUT'; value: string }
  | { type: 'ADD_SUBTASK' }
  | { type: 'REMOVE_SUBTASK'; id: string }
  | { type: 'TOGGLE_MORE_FIELDS' }
  | { type: 'CLOSE_PICKERS' }
  | { type: 'RESET' };

const initialDraftState: TaskDraftState = {
  title: '',
  description: '',
  dueDate: 'Today',
  exactDate: '',
  showCalendarPicker: false,
  calendarYear: new Date().getFullYear(),
  calendarMonth: new Date().getMonth(),
  time: 'No Time',
  showTimePicker: false,
  category: 'Personal',
  showListPicker: false,
  reminder: 'None',
  subtaskInput: '',
  subtasks: [],
  showMoreAddFields: false
};

function draftReducer(state: TaskDraftState, action: TaskDraftAction): TaskDraftState {
  switch (action.type) {
    case 'SET_TITLE':
      return { ...state, title: action.value };
    case 'SET_DESCRIPTION':
      return { ...state, description: action.value };
    case 'SET_DUE_DATE':
      return { ...state, dueDate: action.value };
    case 'SET_EXACT_DATE':
      return { ...state, exactDate: action.value };
    case 'TOGGLE_CALENDAR':
      return {
        ...state,
        showCalendarPicker: !state.showCalendarPicker,
        showTimePicker: false,
        showListPicker: false
      };
    case 'SET_CALENDAR_MONTH':
      return {
        ...state,
        calendarYear: action.year,
        calendarMonth: action.month
      };
    case 'SET_TIME':
      return { ...state, time: action.value, showTimePicker: false };
    case 'TOGGLE_TIME_PICKER':
      return {
        ...state,
        showTimePicker: !state.showTimePicker,
        showCalendarPicker: false,
        showListPicker: false
      };
    case 'SET_CATEGORY':
      return { ...state, category: action.value, showListPicker: false };
    case 'TOGGLE_LIST_PICKER':
      return {
        ...state,
        showListPicker: !state.showListPicker,
        showCalendarPicker: false,
        showTimePicker: false
      };
    case 'SET_REMINDER':
      return { ...state, reminder: action.value };
    case 'SET_SUBTASK_INPUT':
      return { ...state, subtaskInput: action.value };
    case 'ADD_SUBTASK': {
      const text = state.subtaskInput.trim();
      if (!text) return state;
      return {
        ...state,
        subtaskInput: '',
        subtasks: [
          ...state.subtasks,
          { id: `st_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`, text, done: false }
        ]
      };
    }
    case 'REMOVE_SUBTASK':
      return {
        ...state,
        subtasks: state.subtasks.filter((s) => s.id !== action.id)
      };
    case 'TOGGLE_MORE_FIELDS':
      return { ...state, showMoreAddFields: !state.showMoreAddFields };
    case 'CLOSE_PICKERS':
      return {
        ...state,
        showCalendarPicker: false,
        showTimePicker: false,
        showListPicker: false
      };
    case 'RESET':
      return {
        ...initialDraftState,
        calendarYear: new Date().getFullYear(),
        calendarMonth: new Date().getMonth()
      };
    default:
      return state;
  }
}

export interface AddTaskSheetProps {
  visible: boolean;
  onClose: () => void;
  onAddTask: (task: {
    title: string;
    description: string;
    dueDate: string;
    time: string;
    list: string;
    reminder: string;
    subtasks: { id: string; text: string; done: boolean }[];
  }) => void;
}

export function AddTaskSheet({ visible, onClose, onAddTask }: AddTaskSheetProps) {
  const { sc, fs } = useScale();
  const [draft, dispatch] = useReducer(draftReducer, initialDraftState);
  const todayDateStr = formatLocalDate(new Date());

  const handleClose = () => {
    dispatch({ type: 'CLOSE_PICKERS' });
    onClose();
  };

  const handleSave = () => {
    if (!draft.title.trim()) return;
    const resolvedDueDate = resolveDueDateToIso(draft.dueDate, draft.exactDate);
    onAddTask({
      title: draft.title.trim(),
      description: draft.description.trim(),
      dueDate: resolvedDueDate,
      time: draft.time,
      list: draft.category,
      reminder: draft.reminder,
      subtasks: draft.subtasks
    });
    dispatch({ type: 'RESET' });
    onClose();
  };

  return (
    <PullableBottomSheet
      visible={visible}
      onClose={handleClose}
      avoidKeyboard
    >
      <Text style={[styles.sheetHeading, { fontSize: fs(19) }]}>New Task</Text>

      <ScrollView
        style={{ flexShrink: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          style={[styles.sheetTitleInput, { fontSize: fs(16), marginBottom: 10 }]}
          placeholder="What needs doing?"
          placeholderTextColor={Palette.obsidianTextSubtle}
          value={draft.title}
          onChangeText={(v) => dispatch({ type: 'SET_TITLE', value: v })}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={() => {
            if (draft.title.trim()) {
              handleSave();
            }
          }}
        />

        <Pressable
          style={styles.moreOptionsToggleRow}
          onPress={() => dispatch({ type: 'TOGGLE_MORE_FIELDS' })}
          accessibilityLabel="Toggle more options"
        >
          <Plus size={sc(13)} color={Palette.obsidianTextMuted} style={draft.showMoreAddFields ? { transform: [{ rotate: '45deg' }] } : undefined} />
          <Text style={[styles.moreOptionsToggleText, { fontSize: fs(12) }]}>
            {draft.showMoreAddFields ? 'Fewer options' : 'More'}
          </Text>
        </Pressable>

        {draft.showMoreAddFields && (
          <View style={styles.moreOptionsContainer}>
            <View style={[styles.chipsSelectionRow, { marginTop: 4, marginBottom: 10 }]}>
              {(['Today', 'Tomorrow', 'Pick Date'] as const).map((opt) => {
                const isSelected =
                  (opt === 'Today' && draft.dueDate === 'Today' && !draft.exactDate) ||
                  (opt === 'Tomorrow' && draft.dueDate === 'Tomorrow' && !draft.exactDate) ||
                  (opt === 'Pick Date' && (draft.showCalendarPicker || !!draft.exactDate));

                return (
                  <Pressable
                    key={opt}
                    style={[styles.chipButton, isSelected ? styles.chipButtonActive : null]}
                    onPress={() => {
                      if (opt === 'Today') {
                        dispatch({ type: 'SET_DUE_DATE', value: 'Today' });
                        dispatch({ type: 'SET_EXACT_DATE', value: '' });
                        dispatch({ type: 'CLOSE_PICKERS' });
                      } else if (opt === 'Tomorrow') {
                        dispatch({ type: 'SET_DUE_DATE', value: 'Tomorrow' });
                        dispatch({ type: 'SET_EXACT_DATE', value: '' });
                        dispatch({ type: 'CLOSE_PICKERS' });
                      } else {
                        dispatch({ type: 'TOGGLE_CALENDAR' });
                      }
                    }}
                    accessibilityLabel={opt}
                  >
                    <CalendarIcon size={sc(13)} color={isSelected ? Palette.warmApricot : Palette.obsidianTextMuted} />
                    <Text style={[styles.chipButtonText, isSelected ? { color: Palette.warmApricot } : null, { fontSize: fs(12) }]}>
                      {opt === 'Pick Date' && draft.exactDate ? draft.exactDate : opt}
                    </Text>
                    {opt === 'Pick Date' && (
                      <ChevronDown size={sc(11)} color={isSelected ? Palette.warmApricot : Palette.obsidianTextMuted} />
                    )}
                  </Pressable>
                );
              })}
            </View>

            {draft.showCalendarPicker && (
              <View style={styles.calendarPickerContainer}>
                <View style={styles.calendarHeaderRow}>
                  <Pressable
                    style={styles.calendarNavBtn}
                    onPress={() => {
                      if (draft.calendarMonth === 0) {
                        dispatch({ type: 'SET_CALENDAR_MONTH', year: draft.calendarYear - 1, month: 11 });
                      } else {
                        dispatch({ type: 'SET_CALENDAR_MONTH', year: draft.calendarYear, month: draft.calendarMonth - 1 });
                      }
                    }}
                    accessibilityLabel="Previous month"
                  >
                    <ChevronLeft size={sc(16)} color={Palette.obsidianText} />
                  </Pressable>

                  <Text style={[styles.calendarMonthTitle, { fontSize: fs(14) }]}>
                    {MONTH_NAMES_FULL[draft.calendarMonth]} {draft.calendarYear}
                  </Text>

                  <Pressable
                    style={styles.calendarNavBtn}
                    onPress={() => {
                      if (draft.calendarMonth === 11) {
                        dispatch({ type: 'SET_CALENDAR_MONTH', year: draft.calendarYear + 1, month: 0 });
                      } else {
                        dispatch({ type: 'SET_CALENDAR_MONTH', year: draft.calendarYear, month: draft.calendarMonth + 1 });
                      }
                    }}
                    accessibilityLabel="Next month"
                  >
                    <ChevronRight size={sc(16)} color={Palette.obsidianText} />
                  </Pressable>
                </View>

                <View style={styles.calendarWeekdaysHeader}>
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((wd, i) => (
                    <Text key={i} style={[styles.calendarWeekdayLabel, { fontSize: fs(11) }]}>
                      {wd}
                    </Text>
                  ))}
                </View>

                <View style={styles.calendarDaysGrid}>
                  {getCalendarMatrix(draft.calendarYear, draft.calendarMonth).map((cell, idx) => {
                    const isChosen = draft.exactDate === cell.dateStr;
                    return (
                      <Pressable
                        key={`${cell.dateStr}_${idx}`}
                        style={[
                          styles.calendarDayCell,
                          isChosen ? styles.calendarDayCellActive : null,
                          cell.isToday && !isChosen ? styles.calendarDayCellToday : null
                        ]}
                        onPress={() => {
                          dispatch({ type: 'SET_EXACT_DATE', value: cell.dateStr });
                          if (cell.dateStr === todayDateStr) {
                            dispatch({ type: 'SET_DUE_DATE', value: 'Today' });
                          } else {
                            dispatch({ type: 'SET_DUE_DATE', value: 'Upcoming' });
                          }
                        }}
                      >
                        <Text
                          style={[
                            styles.calendarDayNumber,
                            !cell.isCurrentMonth ? styles.calendarDayNumberOtherMonth : null,
                            isChosen ? styles.calendarDayNumberActive : null
                          ]}
                        >
                          {cell.day}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}

            <View style={[styles.chipsSelectionRow, { marginTop: 0, marginBottom: 12 }]}>
              <Pressable
                style={[styles.chipButton, draft.time !== 'No Time' ? styles.chipButtonActive : null]}
                onPress={() => dispatch({ type: 'TOGGLE_TIME_PICKER' })}
                accessibilityLabel="Select time"
              >
                <Clock size={sc(13)} color={draft.time !== 'No Time' ? Palette.warmApricot : Palette.obsidianTextMuted} />
                <Text style={[styles.chipButtonText, draft.time !== 'No Time' ? { color: Palette.warmApricot } : null, { fontSize: fs(12) }]}>
                  {draft.time !== 'No Time' ? draft.time : 'Time'}
                </Text>
                <ChevronDown size={sc(11)} color={draft.time !== 'No Time' ? Palette.warmApricot : Palette.obsidianTextMuted} />
              </Pressable>

              <Pressable
                style={[styles.chipButton, styles.chipButtonActive]}
                onPress={() => dispatch({ type: 'TOGGLE_LIST_PICKER' })}
                accessibilityLabel="Select category list"
              >
                <Folder size={sc(13)} color={Palette.warmApricot} />
                <Text style={[styles.chipButtonText, { color: Palette.warmApricot, fontSize: fs(12) }]}>
                  {draft.category}
                </Text>
                <ChevronDown size={sc(11)} color={Palette.warmApricot} />
              </Pressable>
            </View>

            {draft.showTimePicker && (
              <TimePickerInline
                initialTime={draft.time}
                onApply={(formatted) => {
                  dispatch({ type: 'SET_TIME', value: formatted });
                }}
                onClear={() => {
                  dispatch({ type: 'SET_TIME', value: 'No Time' });
                }}
              />
            )}

            {draft.showListPicker && (
              <View style={[styles.chipsSelectionRow, { marginTop: 0, marginBottom: 12, flexWrap: 'wrap' }]}>
                {['Personal', 'Work', 'Wellness', 'College'].map((cat) => (
                  <Pressable
                    key={cat}
                    style={[styles.chipButton, draft.category === cat ? styles.chipButtonActive : null]}
                    onPress={() => dispatch({ type: 'SET_CATEGORY', value: cat })}
                  >
                    <Text style={[styles.chipButtonText, draft.category === cat ? { color: Palette.warmApricot } : null, { fontSize: fs(11.5) }]}>
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
            <TextInput
              style={[styles.sheetSubtitleInput, { fontSize: fs(13), minHeight: 44, marginTop: 4 }]}
              placeholder="Notes or description (optional)..."
              placeholderTextColor={Palette.obsidianTextSubtle}
              value={draft.description}
              onChangeText={(v) => dispatch({ type: 'SET_DESCRIPTION', value: v })}
              multiline
            />

            <Text style={[styles.fieldSubLabel, { fontSize: fs(10.5), marginTop: 12 }]}>REMINDER</Text>
            <View style={[styles.chipsSelectionRow, { flexWrap: 'wrap' }]}>
              {['None', 'At time', '15m before', '1h before', '1d before'].map((rem) => (
                <Pressable
                  key={rem}
                  style={[styles.chipButton, draft.reminder === rem ? styles.chipButtonActive : null]}
                  onPress={() => dispatch({ type: 'SET_REMINDER', value: rem })}
                >
                  <Bell size={sc(12)} color={draft.reminder === rem ? Palette.warmApricot : Palette.obsidianTextMuted} />
                  <Text style={[styles.chipButtonText, draft.reminder === rem ? { color: Palette.warmApricot } : null, { fontSize: fs(11.5) }]}>
                    {rem}
                  </Text>
                </Pressable>
              ))}
            </View>
            {draft.reminder !== 'None' && draft.time === 'No Time' && (
              <Text style={[styles.reminderHintText, { fontSize: fs(11) }]}>
                No time set — reminder defaults to 9:00 AM
              </Text>
            )}

            <Text style={[styles.fieldSubLabel, { fontSize: fs(10.5), marginTop: 12 }]}>SUBTASKS</Text>
            <View style={styles.subtaskInputRow}>
              <TextInput
                style={[styles.subtaskTextInput, { fontSize: fs(13) }]}
                placeholder="Add subtask..."
                placeholderTextColor={Palette.obsidianTextSubtle}
                value={draft.subtaskInput}
                onChangeText={(v) => dispatch({ type: 'SET_SUBTASK_INPUT', value: v })}
                onSubmitEditing={() => dispatch({ type: 'ADD_SUBTASK' })}
              />
              <Pressable
                style={styles.subtaskAddBtn}
                onPress={() => dispatch({ type: 'ADD_SUBTASK' })}
                accessibilityLabel="Add subtask"
              >
                <Plus size={sc(14)} color="#FAF5EE" />
              </Pressable>
            </View>

            {draft.subtasks.map((st) => (
              <View key={st.id} style={styles.draftSubtaskRow}>
                <Circle size={sc(10)} color={Palette.warmApricot} />
                <Text style={[styles.draftSubtaskText, { fontSize: fs(12.5) }]}>{st.text}</Text>
                <Pressable
                  onPress={() => dispatch({ type: 'REMOVE_SUBTASK', id: st.id })}
                  accessibilityLabel="Remove subtask"
                >
                  <X size={sc(12)} color={Palette.obsidianTextMuted} />
                </Pressable>
              </View>
            ))}
          </View>
        )}

        <Pressable
          style={[styles.primarySaveButton, !draft.title.trim() ? styles.primarySaveButtonDisabled : null, { marginTop: 16 }]}
          onPress={handleSave}
          accessibilityLabel="Save task"
          disabled={!draft.title.trim()}
        >
          <Text style={[styles.primarySaveButtonText, { fontSize: fs(14) }]}>Save Task</Text>
        </Pressable>
      </ScrollView>
    </PullableBottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetHeading: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    marginBottom: 4
  },
  sheetTitleInput: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...font('sans', '400'),
    color: Palette.obsidianText,
    marginTop: 8
  },
  chipsSelectionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12
  },
  chipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12
  },
  chipButtonActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.12)'
  },
  chipButtonText: {
    ...font('sans', '500'),
    color: Palette.obsidianText
  },
  calendarPickerContainer: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 12,
    marginTop: 10,
    marginBottom: 12
  },
  calendarHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 4
  },
  calendarNavBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.obsidianSurfaceElevated,
    alignItems: 'center',
    justifyContent: 'center'
  },
  calendarMonthTitle: {
    ...font('serif', '600'),
    color: Palette.obsidianText
  },
  calendarWeekdaysHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 6
  },
  calendarWeekdayLabel: {
    ...font('mono', '500'),
    color: Palette.obsidianTextMuted,
    width: 32,
    textAlign: 'center'
  },
  calendarDaysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around'
  },
  calendarDayCell: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2
  },
  calendarDayCellActive: {
    backgroundColor: Palette.ctaBg
  },
  calendarDayCellToday: {
    borderWidth: 1,
    borderColor: Palette.warmApricot
  },
  calendarDayNumber: {
    ...font('mono', '400'),
    color: Palette.obsidianText,
    fontSize: 12.5
  },
  calendarDayNumberOtherMonth: {
    color: 'rgba(255, 255, 255, 0.2)'
  },
  calendarDayNumberActive: {
    color: Palette.ctaText,
    fontWeight: '700'
  },
  moreOptionsToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    marginTop: 2,
    marginBottom: 4
  },
  moreOptionsToggleText: {
    ...font('sans', '500'),
    color: Palette.obsidianTextMuted
  },
  moreOptionsContainer: {
    paddingTop: 6,
    paddingBottom: 6,
    borderTopWidth: 1,
    borderTopColor: Palette.obsidianBorderSubtle
  },
  sheetSubtitleInput: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...font('sans', '400'),
    color: Palette.obsidianText,
    marginTop: 8,
    marginBottom: 4
  },
  fieldSubLabel: {
    ...font('mono', '500'),
    color: Palette.obsidianTextMuted,
    marginBottom: 6
  },
  reminderHintText: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 6,
    marginBottom: 4
  },
  subtaskInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8
  },
  subtaskTextInput: {
    flex: 1,
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 12,
    paddingVertical: 8,
    ...font('sans', '400'),
    color: Palette.obsidianText
  },
  subtaskAddBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.obsidianSurfaceElevated,
    alignItems: 'center',
    justifyContent: 'center'
  },
  draftSubtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4
  },
  draftSubtaskText: {
    flex: 1,
    ...font('sans', '400'),
    color: Palette.obsidianText
  },
  primarySaveButton: {
    backgroundColor: Palette.ctaBg,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18
  },
  primarySaveButtonDisabled: {
    opacity: 0.5
  },
  primarySaveButtonText: {
    ...font('sans', '600'),
    color: Palette.ctaText
  }
});
