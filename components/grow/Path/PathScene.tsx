import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Dimensions,
  Animated
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Compass, List, Navigation } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { DayActivity } from '@/services/garden/activityAdapter';
import { PathDaySheet } from './PathDaySheet';

interface PathSceneProps {
  days: DayActivity[];
  latestDayNumber: number;
  onBack: () => void;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function PathScene({ days, latestDayNumber, onBack }: PathSceneProps) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<any>(null);
  const currentDayY = useRef<number>(0);
  const [selectedDay, setSelectedDay] = useState<DayActivity | null>(null);
  const [isListView, setIsListView] = useState(false);

  const displayDays = [...days].sort((a, b) => b.dayNumber - a.dayNumber);

  const scrollToToday = () => {
    const targetY = currentDayY.current > 0
      ? currentDayY.current
      : 80 + Math.max(0, displayDays.findIndex((d) => d.dayNumber === latestDayNumber)) * 62;

    scrollRef.current?.scrollTo({
      y: Math.max(0, targetY - (SCREEN_HEIGHT / 2) + 60),
      animated: true
    });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToToday();
    }, 150);
    return () => clearTimeout(timer);
  }, [latestDayNumber]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topHeader}>
        <Pressable
          style={styles.backBtn}
          onPress={onBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityLabel="Back to Grow"
          accessibilityRole="button"
        >
          <ChevronLeft size={22} color="#FAF5EE" />
        </Pressable>

        <Text style={styles.headerTitle}>Your Path</Text>

        <View style={styles.headerRight}>
          <Pressable
            style={styles.toggleViewBtn}
            onPress={() => setIsListView(!isListView)}
            accessibilityLabel="Toggle list view"
          >
            {isListView ? <Compass size={17} color="#A89E96" /> : <List size={17} color="#A89E96" />}
          </Pressable>

          <Text style={styles.headerDayCount}>Day {latestDayNumber}</Text>
        </View>
      </View>

      {isListView ? (
        <ScrollView
          contentContainerStyle={[styles.listContainer, { paddingBottom: insets.bottom + 40 }]}
          showsVerticalScrollIndicator={false}
        >
          {displayDays.map((day) => (
            <Pressable
              key={day.dayNumber}
              style={[
                styles.listCard,
                day.dayNumber === latestDayNumber && styles.listCardCurrent
              ]}
              onPress={() => setSelectedDay(day)}
            >
              <View style={styles.listCardLeft}>
                <View
                  style={[
                    styles.listNodeCircle,
                    day.dayNumber === latestDayNumber && styles.listNodeCurrentCircle
                  ]}
                >
                  <Text
                    style={[
                      styles.listNodeNumber,
                      day.dayNumber === latestDayNumber && styles.listNodeCurrentNumber
                    ]}
                  >
                    {day.dayNumber}
                  </Text>
                </View>

                <View>
                  <Text style={styles.listCardTitle}>
                    Day {day.dayNumber} · {day.dayTitle}
                  </Text>
                  <Text style={styles.listCardDate}>{day.dateLabel}</Text>
                </View>
              </View>

              <Text style={styles.listCardAction}>View</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.sceneryWrapper}>
          <View style={styles.topMistGradient} pointerEvents="none" />

          <ScrollView
            ref={scrollRef}
            contentContainerStyle={[
              styles.pathScrollContent,
              { paddingTop: 80, paddingBottom: insets.bottom + 90 }
            ]}
            showsVerticalScrollIndicator={false}
          >
            {displayDays.map((day, idx) => {
              const isCurrent = day.dayNumber === latestDayNumber;
              const xOffset = Math.sin(day.dayNumber * 0.85) * 44;

              return (
                <View
                  key={day.dayNumber}
                  style={[styles.stoneRow, { transform: [{ translateX: xOffset }] }]}
                  onLayout={isCurrent ? (e) => {
                    currentDayY.current = e.nativeEvent.layout.y;
                  } : undefined}
                >
                  {isCurrent && (
                    <View style={styles.youAreHereTooltip} pointerEvents="none">
                      <Text style={styles.youAreHereText}>YOU ARE HERE</Text>
                    </View>
                  )}

                  <Pressable
                    style={[styles.stoneMarker, isCurrent && styles.stoneMarkerCurrent]}
                    onPress={() => setSelectedDay(day)}
                    accessibilityRole="button"
                    accessibilityLabel={`Day ${day.dayNumber}`}
                  >
                    {isCurrent && <View style={styles.currentStoneGlow} />}
                    <Text
                      style={[
                        styles.stoneNumberText,
                        isCurrent && styles.stoneNumberCurrentText
                      ]}
                    >
                      {day.dayNumber}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>

          <Pressable
            style={[styles.todayFloatingPill, { bottom: insets.bottom + 24 }]}
            onPress={scrollToToday}
            accessibilityRole="button"
            accessibilityLabel="Scroll to today"
          >
            <Navigation size={13} color="#14100D" />
            <Text style={styles.todayFloatingText}>Today</Text>
          </Pressable>
        </View>
      )}

      <PathDaySheet
        day={selectedDay}
        visible={!!selectedDay}
        onClose={() => setSelectedDay(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0806'
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 163, 115, 0.15)',
    zIndex: 10,
    backgroundColor: '#0D0A08'
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(36, 28, 22, 0.65)'
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 20,
    color: Palette.obsidianText
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  toggleViewBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(36, 28, 22, 0.5)'
  },
  headerDayCount: {
    ...font('serif', '500'),
    fontSize: 14,
    color: Palette.warmApricot
  },
  sceneryWrapper: {
    flex: 1,
    position: 'relative'
  },
  backgroundImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
    opacity: 0.92
  },
  topMistGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: 'rgba(10, 8, 6, 0.45)',
    zIndex: 2
  },
  pathScrollContent: {
    alignItems: 'center',
    gap: 22
  },
  stoneRow: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  youAreHereTooltip: {
    position: 'absolute',
    top: -26,
    backgroundColor: '#EBD2B0',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10
  },
  youAreHereText: {
    ...font('sans', '700'),
    fontSize: 9,
    color: '#1C1510',
    letterSpacing: 0.8
  },
  stoneMarker: {
    width: 52,
    height: 40,
    borderRadius: 22,
    backgroundColor: 'rgba(38, 30, 24, 0.88)',
    borderWidth: 1.5,
    borderColor: 'rgba(180, 160, 140, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3
  },
  stoneMarkerCurrent: {
    backgroundColor: 'rgba(56, 44, 32, 0.95)',
    borderColor: Palette.warmApricot,
    borderWidth: 2,
    transform: [{ scale: 1.1 }]
  },
  currentStoneGlow: {
    position: 'absolute',
    width: 66,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(246, 201, 142, 0.25)',
    zIndex: -1
  },
  stoneNumberText: {
    ...font('sans', '600'),
    fontSize: 14,
    color: '#D4C9BF'
  },
  stoneNumberCurrentText: {
    color: Palette.warmApricot,
    fontSize: 15
  },
  todayFloatingPill: {
    position: 'absolute',
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.warmApricot,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5
  },
  todayFloatingText: {
    ...font('sans', '600'),
    fontSize: 12,
    color: '#14100D'
  },
  listContainer: {
    padding: 20,
    gap: 10
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(26, 20, 16, 0.75)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.2)'
  },
  listCardCurrent: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(40, 30, 22, 0.88)'
  },
  listCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14
  },
  listNodeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(40, 32, 26, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)'
  },
  listNodeCurrentCircle: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(246, 201, 142, 0.15)'
  },
  listNodeNumber: {
    ...font('sans', '600'),
    fontSize: 13,
    color: '#D4C9BF'
  },
  listNodeCurrentNumber: {
    color: Palette.warmApricot
  },
  listCardTitle: {
    ...font('serif', '600'),
    fontSize: 15,
    color: Palette.obsidianText
  },
  listCardDate: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  listCardAction: {
    ...font('sans', '500'),
    fontSize: 12,
    color: Palette.warmApricot
  }
});
