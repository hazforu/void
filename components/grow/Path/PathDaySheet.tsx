import React from 'react';
import { StyleSheet, View, Text, Pressable, Modal } from 'react-native';
import { X, CheckCircle2, Sprout, BookOpen, ShieldCheck } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { DayActivity } from '@/services/garden/activityAdapter';

interface PathDaySheetProps {
  day: DayActivity | null;
  visible: boolean;
  onClose: () => void;
}

export function PathDaySheet({ day, visible, onClose }: PathDaySheetProps) {
  if (!day) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheetContainer} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handleBar} />

          <View style={styles.headerRow}>
            <View>
              <Text style={styles.dayTitleText}>
                Day {day.dayNumber} · {day.dayTitle}
              </Text>
              <Text style={styles.dateLabelText}>{day.dateLabel}</Text>
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.closeBtn}
              accessibilityLabel="Close day details"
            >
              <X size={18} color="#A89E96" />
            </Pressable>
          </View>

          <View style={styles.badgesRow}>
            {day.habitsChecked > 0 && (
              <View style={styles.badgeItem}>
                <Sprout size={13} color={Palette.warmApricot} />
                <Text style={styles.badgeText}>
                  {day.habitsChecked} {day.habitsChecked === 1 ? 'habit' : 'habits'}
                </Text>
              </View>
            )}

            {day.tasksDone > 0 && (
              <View style={styles.badgeItem}>
                <CheckCircle2 size={13} color={Palette.warmApricot} />
                <Text style={styles.badgeText}>
                  {day.tasksDone} {day.tasksDone === 1 ? 'task' : 'tasks'}
                </Text>
              </View>
            )}

            {day.journalWritten && (
              <View style={styles.badgeItem}>
                <BookOpen size={13} color={Palette.warmApricot} />
                <Text style={styles.badgeText}>1 journal entry</Text>
              </View>
            )}

            {day.urgesResisted > 0 && (
              <View style={styles.badgeItem}>
                <ShieldCheck size={13} color={Palette.warmApricot} />
                <Text style={styles.badgeText}>Held firm</Text>
              </View>
            )}
          </View>

          <View style={styles.quoteCard}>
            <Text style={styles.quoteText}>"{day.reflectionQuote}"</Text>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 6, 5, 0.75)',
    justifyContent: 'flex-end'
  },
  sheetContainer: {
    backgroundColor: '#16110E',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.3)',
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 36
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignSelf: 'center',
    marginBottom: 16
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14
  },
  dayTitleText: {
    ...font('serif', '600'),
    fontSize: 20,
    color: Palette.obsidianText
  },
  dateLabelText: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(40, 32, 26, 0.6)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18
  },
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(36, 28, 22, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.2)'
  },
  badgeText: {
    ...font('sans', '500'),
    fontSize: 12,
    color: '#E8DFD8'
  },
  quoteCard: {
    backgroundColor: 'rgba(24, 18, 14, 0.72)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.15)'
  },
  quoteText: {
    ...font('serif', '400'),
    fontSize: 14,
    fontStyle: 'italic',
    color: Palette.warmApricot,
    lineHeight: 20,
    textAlign: 'center'
  }
});

