import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  Modal
} from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { Clock, Minus, Plus } from 'lucide-react-native';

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

const DIAL_SIZE = 224;
const DIAL_CENTER = DIAL_SIZE / 2;
const DIAL_RADIUS = 84;
const DIAL_HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const DIAL_MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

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
  const [showDialModal, setShowDialModal] = useState(false);
  const [dialUnit, setDialUnit] = useState<'hour' | 'minute'>('hour');
  const [dialHour, setDialHour] = useState(parsed.h);
  const [dialMinute, setDialMinute] = useState(parsed.m);
  const [dialPeriod, setDialPeriod] = useState<'AM' | 'PM'>(parsed.p);
  const [focusedField, setFocusedField] = useState<'hour' | 'minute' | null>(null);

  const hourInputRef = useRef<React.ElementRef<typeof TextInput>>(null);
  const minuteInputRef = useRef<React.ElementRef<typeof TextInput>>(null);

  const pad2 = (n: number) => n.toString().padStart(2, '0');
  const clampHour = (s: string) => {
    const n = parseInt(s, 10);
    return !n || n <= 0 ? 12 : Math.min(12, n);
  };
  const clampMinute = (s: string) => {
    const n = parseInt(s, 10);
    return isNaN(n) || n < 0 ? 0 : Math.min(59, n);
  };

  const openObsidianDial = () => {
    setDialHour(clampHour(hourStr));
    setDialMinute(clampMinute(minuteStr));
    setDialPeriod(period);
    setDialUnit('hour');
    setShowDialModal(true);
  };

  const handleHourChange = (val: string) => {
    const digits = val.replace(/[^0-9]/g, '');
    if (digits === '') return setHourStr('');
    if (digits.length === 1) {
      const digitNum = parseInt(digits, 10);
      if (digitNum >= 2 && digitNum <= 9) {
        setHourStr(pad2(digitNum));
        minuteInputRef.current?.focus();
      } else {
        setHourStr(digits);
      }
      return;
    }
    let num = parseInt(digits.slice(0, 2), 10);
    if (num > 12) num = 12;
    if (num === 0) num = 12;
    setHourStr(pad2(num));
    minuteInputRef.current?.focus();
  };

  const handleHourBlur = () => {
    setFocusedField(null);
    setHourStr(pad2(clampHour(hourStr)));
  };

  const handleMinuteChange = (val: string) => {
    const digits = val.replace(/[^0-9]/g, '');
    if (digits === '') return setMinuteStr('');
    const num = Math.min(59, parseInt(digits.slice(0, 2), 10));
    setMinuteStr(digits.length >= 2 ? pad2(num) : digits);
  };

  const handleMinuteBlur = () => {
    setFocusedField(null);
    setMinuteStr(pad2(clampMinute(minuteStr)));
  };

  const handleDone = () => onApply(`${clampHour(hourStr)}:${pad2(clampMinute(minuteStr))} ${period}`);

  const handAngle =
    dialUnit === 'hour'
      ? ((dialHour % 12) * 30 - 90) * (Math.PI / 180)
      : (dialMinute * 6 - 90) * (Math.PI / 180);
  const hx = DIAL_CENTER + Math.cos(handAngle) * (DIAL_RADIUS - 2);
  const hy = DIAL_CENTER + Math.sin(handAngle) * (DIAL_RADIUS - 2);

  return (
    <View style={styles.cardContainer}>
      <View style={styles.headerRow}>
        <Text style={[styles.headerLabel, { fontSize: fs(11) }]}>SET TIME</Text>
        <Pressable style={styles.dialToggleBtn} onPress={openObsidianDial} accessibilityLabel="Open clock dial">
          <Clock size={sc(12)} color={Palette.warmApricot} />
          <Text style={[styles.dialToggleBtnText, { fontSize: fs(11) }]}>Clock dial</Text>
        </Pressable>
      </View>

      <View style={styles.inputRow}>
        {[
          { key: 'hour' as const, ref: hourInputRef, val: hourStr, onChange: handleHourChange, onBlur: handleHourBlur, sub: 'hr', a11y: 'Hour' },
          { key: 'minute' as const, ref: minuteInputRef, val: minuteStr, onChange: handleMinuteChange, onBlur: handleMinuteBlur, sub: 'min', a11y: 'Minute' },
        ].map((f, idx) => (
          <React.Fragment key={f.key}>
            {idx === 1 && <Text style={styles.colonSeparator}>:</Text>}
            <View style={styles.inputColumn}>
              <TextInput
                ref={f.ref}
                style={[styles.timeInputBox, focusedField === f.key && styles.timeInputBoxFocused]}
                value={f.val}
                onChangeText={f.onChange}
                onFocus={() => setFocusedField(f.key)}
                onBlur={f.onBlur}
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
                accessibilityLabel={f.a11y}
              />
              <Text style={[styles.inputSubLabel, { fontSize: fs(11) }]}>{f.sub}</Text>
            </View>
          </React.Fragment>
        ))}

        <View style={styles.periodCol}>
          {(['AM', 'PM'] as const).map((p) => (
            <Pressable
              key={p}
              style={[styles.periodBtn, period === p && styles.periodBtnActive]}
              onPress={() => setPeriod(p)}
              accessibilityLabel={`Select ${p}`}
            >
              <Text style={[styles.periodBtnText, period === p && styles.periodBtnTextActive, { fontSize: fs(11) }]}>{p}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Pressable style={styles.clearBtn} onPress={onClear} accessibilityLabel={clearLabel}>
          <Text style={[styles.clearBtnText, { fontSize: fs(12) }]}>{clearLabel}</Text>
        </Pressable>
        <Pressable style={styles.doneBtn} onPress={handleDone} accessibilityLabel="Done">
          <Text style={[styles.doneBtnText, { fontSize: fs(12) }]}>Done</Text>
        </Pressable>
      </View>

      <Modal visible={showDialModal} transparent animationType="fade" onRequestClose={() => setShowDialModal(false)}>
        <View style={styles.dialOverlay}>
          <View style={styles.dialCard}>
            <Text style={styles.dialTitle}>SELECT TIME</Text>

            <View style={styles.dialReadoutRow}>
              {(['hour', 'minute'] as const).map((unit, idx) => {
                const active = dialUnit === unit;
                const val = unit === 'hour' ? dialHour : dialMinute;
                return (
                  <React.Fragment key={unit}>
                    {idx === 1 && <Text style={styles.dialColon}>:</Text>}
                    <Pressable style={[styles.dialDigitBox, active && styles.dialDigitBoxActive]} onPress={() => setDialUnit(unit)}>
                      <Text style={[styles.dialDigitText, active && styles.dialDigitTextActive]}>{pad2(val)}</Text>
                    </Pressable>
                  </React.Fragment>
                );
              })}

              <View style={styles.dialPeriodCol}>
                {(['AM', 'PM'] as const).map((p) => (
                  <Pressable
                    key={p}
                    style={[styles.dialPeriodPill, dialPeriod === p && styles.dialPeriodPillActive]}
                    onPress={() => setDialPeriod(p)}
                  >
                    <Text style={[styles.dialPeriodText, dialPeriod === p && styles.dialPeriodTextActive]}>{p}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.dialFace}>
              <Svg width={DIAL_SIZE} height={DIAL_SIZE} style={StyleSheet.absoluteFill}>
                <Line x1={DIAL_CENTER} y1={DIAL_CENTER} x2={hx} y2={hy} stroke={Palette.warmApricot} strokeWidth={2} strokeLinecap="round" />
                <Circle cx={DIAL_CENTER} cy={DIAL_CENTER} r={4} fill={Palette.warmApricot} />
                {dialUnit === 'minute' && dialMinute % 5 !== 0 && <Circle cx={hx} cy={hy} r={6} fill={Palette.warmApricot} />}
              </Svg>

              {(dialUnit === 'hour' ? DIAL_HOURS : DIAL_MINUTES).map((val, idx) => {
                const angle = (idx * 30 - 90) * (Math.PI / 180);
                const cx = DIAL_CENTER + Math.cos(angle) * DIAL_RADIUS;
                const cy = DIAL_CENTER + Math.sin(angle) * DIAL_RADIUS;
                const isSelected = dialUnit === 'hour' ? dialHour === val : dialMinute === val;
                return (
                  <Pressable
                    key={val}
                    onPress={() => {
                      if (dialUnit === 'hour') {
                        setDialHour(val);
                        setDialUnit('minute');
                      } else {
                        setDialMinute(val);
                      }
                    }}
                    style={[styles.dialNode, { left: cx - 18, top: cy - 18 }, isSelected && styles.dialNodeActive]}
                  >
                    <Text style={[styles.dialNodeText, isSelected && styles.dialNodeTextActive]}>
                      {dialUnit === 'minute' ? pad2(val) : val}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {dialUnit === 'minute' && (
              <View style={styles.minuteStepRow}>
                <Pressable style={styles.minuteStepBtn} onPress={() => setDialMinute((m) => (m + 59) % 60)} accessibilityLabel="Decrease minute">
                  <Minus size={14} color="#D6CBC0" />
                </Pressable>
                <Text style={styles.minuteStepLabel}>Fine tune minute</Text>
                <Pressable style={styles.minuteStepBtn} onPress={() => setDialMinute((m) => (m + 1) % 60)} accessibilityLabel="Increase minute">
                  <Plus size={14} color="#D6CBC0" />
                </Pressable>
              </View>
            )}

            <View style={styles.dialFooter}>
              <Pressable
                style={styles.clearBtn}
                onPress={() => {
                  setShowDialModal(false);
                  onClear();
                }}
              >
                <Text style={styles.clearBtnText}>{clearLabel}</Text>
              </Pressable>
              <View style={styles.dialFooterRight}>
                <Pressable style={styles.clearBtn} onPress={() => setShowDialModal(false)}>
                  <Text style={styles.clearBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={styles.doneBtn}
                  onPress={() => {
                    setHourStr(pad2(dialHour));
                    setMinuteStr(pad2(dialMinute));
                    setPeriod(dialPeriod);
                    setShowDialModal(false);
                    onApply(`${dialHour}:${pad2(dialMinute)} ${dialPeriod}`);
                  }}
                >
                  <Text style={styles.doneBtnText}>Set time</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>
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
    marginBottom: 12,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  headerLabel: { ...font('sans', '600'), color: Palette.obsidianTextMuted, letterSpacing: 0.8 },
  dialToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(212, 163, 115, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
  },
  dialToggleBtnText: { ...font('sans', '500'), color: Palette.warmApricot },
  inputRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 14 },
  inputColumn: { alignItems: 'center' },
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
    padding: 0,
  },
  timeInputBoxFocused: { borderColor: Palette.warmApricot, backgroundColor: 'rgba(212, 163, 115, 0.08)' },
  inputSubLabel: { ...font('sans', '500'), color: Palette.obsidianTextMuted, marginTop: 4 },
  colonSeparator: { ...font('mono', '700'), fontSize: 22, color: Palette.obsidianTextMuted, marginBottom: 16 },
  periodCol: { flexDirection: 'column', gap: 4, marginLeft: 4, marginBottom: 16 },
  periodBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: Palette.obsidianSurfaceElevated,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  periodBtnActive: { borderColor: Palette.warmApricot, backgroundColor: 'rgba(212, 163, 115, 0.16)' },
  periodBtnText: { ...font('mono', '600'), color: Palette.obsidianTextMuted },
  periodBtnTextActive: { color: Palette.warmApricot },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  clearBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  clearBtnText: { ...font('sans', '500'), color: Palette.obsidianTextMuted },
  doneBtn: { paddingHorizontal: 18, paddingVertical: 6, borderRadius: 14, backgroundColor: Palette.ctaBg },
  doneBtnText: { ...font('sans', '600'), color: Palette.ctaText },
  dialOverlay: { flex: 1, backgroundColor: 'rgba(6, 5, 4, 0.82)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  dialCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#16120F',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 20,
    alignItems: 'center',
  },
  dialTitle: { ...font('sans', '600'), fontSize: 10.5, letterSpacing: 1.4, color: '#968C83', alignSelf: 'flex-start', marginBottom: 12 },
  dialReadoutRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 18 },
  dialDigitBox: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#211B16',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  dialDigitBoxActive: { backgroundColor: 'rgba(212, 163, 115, 0.16)', borderColor: Palette.warmApricot },
  dialDigitText: { ...font('mono', '700'), fontSize: 28, color: '#A89E96' },
  dialDigitTextActive: { color: Palette.warmApricot },
  dialColon: { ...font('mono', '700'), fontSize: 26, color: '#968C83' },
  dialPeriodCol: { gap: 5, marginLeft: 6 },
  dialPeriodPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#211B16',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  dialPeriodPillActive: { backgroundColor: 'rgba(212, 163, 115, 0.18)', borderColor: Palette.warmApricot },
  dialPeriodText: { ...font('sans', '600'), fontSize: 11, color: '#968C83' },
  dialPeriodTextActive: { color: Palette.warmApricot },
  dialFace: {
    width: DIAL_SIZE,
    height: DIAL_SIZE,
    borderRadius: DIAL_SIZE / 2,
    backgroundColor: '#1E1814',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    position: 'relative',
    marginBottom: 14,
  },
  dialNode: { position: 'absolute', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dialNodeActive: { backgroundColor: Palette.warmApricot },
  dialNodeText: { ...font('sans', '500'), fontSize: 14, color: '#D6CBC0' },
  dialNodeTextActive: { ...font('sans', '700'), color: '#0C0A09' },
  minuteStepRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  minuteStepBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#211B16',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  minuteStepLabel: { ...font('sans', '400'), fontSize: 12, color: '#968C83' },
  dialFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.07)',
  },
  dialFooterRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
