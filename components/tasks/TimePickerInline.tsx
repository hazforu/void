import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  Platform
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Clock } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';

interface TimePickerInlineProps {
  initialTime?: string;
  onApply: (formattedTime: string) => void;
  onClear: () => void;
  clearLabel?: string;
}

function parseInitialTime(timeStr?: string): { h: number; m: number; p: 'AM' | 'PM' } {
  if (!timeStr || timeStr === 'No Time' || timeStr === 'None') {
    return { h: 6, m: 0, p: 'PM' };
  }
  const parts = timeStr.trim().split(' ');
  const period = parts[1]?.toUpperCase() === 'AM' ? 'AM' : 'PM';
  const timeParts = (parts[0] || '6:00').split(':');
  const h = parseInt(timeParts[0], 10) || 6;
  const m = parseInt(timeParts[1], 10) || 0;
  return { h, m, p: period };
}

function clockToDate(h: number, m: number, p: 'AM' | 'PM'): Date {
  const d = new Date();
  let hh = h % 12;
  if (p === 'PM') hh += 12;
  d.setHours(hh, m, 0, 0);
  return d;
}

function dateToClock(d: Date): { h: number; m: number; p: 'AM' | 'PM' } {
  const h24 = d.getHours();
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return { h, m: d.getMinutes(), p: h24 >= 12 ? 'PM' : 'AM' };
}

export function TimePickerInline({
  initialTime,
  onApply,
  onClear,
  clearLabel = 'Clear'
}: TimePickerInlineProps) {
  const { sc, fs } = useScale();
  const parsed = parseInitialTime(initialTime);

  const [hourStr, setHourStr] = useState(parsed.h.toString().padStart(2, '0'));
  const [minuteStr, setMinuteStr] = useState(parsed.m.toString().padStart(2, '0'));
  const [period, setPeriod] = useState<'AM' | 'PM'>(parsed.p);
  const [showNativeDial, setShowNativeDial] = useState(false);
  const [focusedField, setFocusedField] = useState<'hour' | 'minute' | null>(null);

  const hourInputRef = useRef<React.ElementRef<typeof TextInput>>(null);
  const minuteInputRef = useRef<React.ElementRef<typeof TextInput>>(null);

  const handleHourChange = (val: string) => {
    const digits = val.replace(/[^0-9]/g, '');
    if (digits === '') {
      setHourStr('');
      return;
    }
    if (digits.length === 1) {
      const digitNum = parseInt(digits, 10);
      if (digitNum >= 2 && digitNum <= 9) {
        setHourStr(digits.padStart(2, '0'));
        minuteInputRef.current?.focus();
      } else {
        setHourStr(digits);
      }
    } else {
      let num = parseInt(digits.slice(0, 2), 10);
      if (num > 12) num = 12;
      if (num === 0) num = 12;
      setHourStr(num.toString().padStart(2, '0'));
      minuteInputRef.current?.focus();
    }
  };

  const handleHourBlur = () => {
    setFocusedField(null);
    let num = parseInt(hourStr, 10);
    if (isNaN(num) || num <= 0) num = 12;
    if (num > 12) num = 12;
    setHourStr(num.toString().padStart(2, '0'));
  };

  const handleMinuteChange = (val: string) => {
    const digits = val.replace(/[^0-9]/g, '');
    if (digits === '') {
      setMinuteStr('');
      return;
    }
    let num = parseInt(digits.slice(0, 2), 10);
    if (num > 59) num = 59;
    if (digits.length >= 2) {
      setMinuteStr(num.toString().padStart(2, '0'));
    } else {
      setMinuteStr(digits);
    }
  };

  const handleMinuteBlur = () => {
    setFocusedField(null);
    let num = parseInt(minuteStr, 10);
    if (isNaN(num) || num < 0) num = 0;
    if (num > 59) num = 59;
    setMinuteStr(num.toString().padStart(2, '0'));
  };

  const handleDone = () => {
    let h = parseInt(hourStr, 10);
    if (isNaN(h) || h <= 0) h = 12;
    if (h > 12) h = 12;

    let m = parseInt(minuteStr, 10);
    if (isNaN(m) || m < 0) m = 0;
    if (m > 59) m = 59;

    const formatted = `${h}:${m.toString().padStart(2, '0')} ${period}`;
    onApply(formatted);
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.headerRow}>
        <Text style={[styles.headerLabel, { fontSize: fs(11) }]}>SET TIME</Text>
        {Platform.OS === 'android' && (
          <Pressable
            style={styles.dialToggleBtn}
            onPress={() => setShowNativeDial(true)}
            accessibilityLabel="Open clock dial"
          >
            <Clock size={sc(12)} color={Palette.warmApricot} />
            <Text style={[styles.dialToggleBtnText, { fontSize: fs(11) }]}>Clock dial</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.inputRow}>
        <View style={styles.inputColumn}>
          <TextInput
            ref={hourInputRef}
            style={[
              styles.timeInputBox,
              focusedField === 'hour' ? styles.timeInputBoxFocused : null
            ]}
            value={hourStr}
            onChangeText={handleHourChange}
            onFocus={() => setFocusedField('hour')}
            onBlur={handleHourBlur}
            keyboardType="number-pad"
            maxLength={2}
            selectTextOnFocus
            accessibilityLabel="Hour"
          />
          <Text style={[styles.inputSubLabel, { fontSize: fs(11) }]}>hr</Text>
        </View>

        <Text style={styles.colonSeparator}>:</Text>

        <View style={styles.inputColumn}>
          <TextInput
            ref={minuteInputRef}
            style={[
              styles.timeInputBox,
              focusedField === 'minute' ? styles.timeInputBoxFocused : null
            ]}
            value={minuteStr}
            onChangeText={handleMinuteChange}
            onFocus={() => setFocusedField('minute')}
            onBlur={handleMinuteBlur}
            keyboardType="number-pad"
            maxLength={2}
            selectTextOnFocus
            accessibilityLabel="Minute"
          />
          <Text style={[styles.inputSubLabel, { fontSize: fs(11) }]}>min</Text>
        </View>

        <View style={styles.periodCol}>
          <Pressable
            style={[styles.periodBtn, period === 'AM' ? styles.periodBtnActive : null]}
            onPress={() => setPeriod('AM')}
            accessibilityLabel="Select AM"
          >
            <Text style={[styles.periodBtnText, period === 'AM' ? styles.periodBtnTextActive : null, { fontSize: fs(11) }]}>
              AM
            </Text>
          </Pressable>
          <Pressable
            style={[styles.periodBtn, period === 'PM' ? styles.periodBtnActive : null]}
            onPress={() => setPeriod('PM')}
            accessibilityLabel="Select PM"
          >
            <Text style={[styles.periodBtnText, period === 'PM' ? styles.periodBtnTextActive : null, { fontSize: fs(11) }]}>
              PM
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          style={styles.clearBtn}
          onPress={onClear}
          accessibilityLabel={clearLabel}
        >
          <Text style={[styles.clearBtnText, { fontSize: fs(12) }]}>{clearLabel}</Text>
        </Pressable>

        <Pressable
          style={styles.doneBtn}
          onPress={handleDone}
          accessibilityLabel="Done"
        >
          <Text style={[styles.doneBtnText, { fontSize: fs(12) }]}>Done</Text>
        </Pressable>
      </View>

      {Platform.OS === 'android' && showNativeDial && (
        <DateTimePicker
          mode="time"
          is24Hour={false}
          value={clockToDate(
            parseInt(hourStr, 10) || 12,
            parseInt(minuteStr, 10) || 0,
            period
          )}
          neutralButton={{ label: clearLabel }}
          onChange={(event, date) => {
            setShowNativeDial(false);
            if (event.type === 'set' && date) {
              const c = dateToClock(date);
              setHourStr(c.h.toString().padStart(2, '0'));
              setMinuteStr(c.m.toString().padStart(2, '0'));
              setPeriod(c.p);
            } else if (event.type === 'neutralButtonPressed') {
              onClear();
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 14,
    marginBottom: 12
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  headerLabel: {
    ...font('sans', '600'),
    color: Palette.obsidianTextMuted,
    letterSpacing: 0.8
  },
  dialToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(212, 163, 115, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)'
  },
  dialToggleBtnText: {
    ...font('sans', '500'),
    color: Palette.warmApricot
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 14
  },
  inputColumn: {
    alignItems: 'center'
  },
  timeInputBox: {
    width: 60,
    height: 48,
    borderRadius: 10,
    backgroundColor: Palette.obsidianSurfaceElevated,
    borderWidth: 1.5,
    borderColor: Palette.obsidianBorder,
    ...font('mono', '700'),
    fontSize: 22,
    color: Palette.obsidianText,
    textAlign: 'center',
    padding: 0
  },
  timeInputBoxFocused: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.08)'
  },
  inputSubLabel: {
    ...font('sans', '500'),
    color: Palette.obsidianTextMuted,
    marginTop: 4
  },
  colonSeparator: {
    ...font('mono', '700'),
    fontSize: 22,
    color: Palette.obsidianTextMuted,
    marginBottom: 16
  },
  periodCol: {
    flexDirection: 'column',
    gap: 4,
    marginLeft: 4,
    marginBottom: 16
  },
  periodBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: Palette.obsidianSurfaceElevated,
    borderWidth: 1,
    borderColor: 'transparent'
  },
  periodBtnActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.16)'
  },
  periodBtnText: {
    ...font('mono', '600'),
    color: Palette.obsidianTextMuted
  },
  periodBtnTextActive: {
    color: Palette.warmApricot
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)'
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8
  },
  clearBtnText: {
    ...font('sans', '500'),
    color: Palette.obsidianTextMuted
  },
  doneBtn: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: Palette.ctaBg
  },
  doneBtnText: {
    ...font('sans', '600'),
    color: Palette.ctaText
  }
});
