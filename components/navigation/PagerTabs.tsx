import React, { useCallback, useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  Pressable,
  StyleProp,
  StyleSheet,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import PagerView from 'react-native-pager-view';
import * as Haptics from 'expo-haptics';

import { useSettings } from '@/constants/SettingsStore';

export const AnimatedPagerView = Animated.createAnimatedComponent(PagerView);

type Options = {
  onIndexChange?: (index: number) => void;
};

export function usePagerNav({ onIndexChange }: Options = {}) {
  const { reducedMotion } = useSettings();

  const pagerRef = useRef<PagerView>(null);
  const positionAV = useRef(new Animated.Value(0)).current;
  const offsetAV = useRef(new Animated.Value(0)).current;
  const position = useRef(Animated.add(positionAV, offsetAV)).current;

  const userSwiped = useRef(false);
  const latest = useRef({ onIndexChange, reducedMotion });
  latest.current = { onIndexChange, reducedMotion };

  const onPageScroll = useRef(
    Animated.event([{ nativeEvent: { position: positionAV, offset: offsetAV } }], {
      useNativeDriver: true,
    })
  ).current;

  const onPageScrollStateChanged = useCallback((e: any) => {
    const state = e.nativeEvent.pageScrollState;
    if (state === 'dragging') userSwiped.current = true;
    if (state === 'idle') userSwiped.current = false;
  }, []);

  const onPageSelected = useCallback((e: any) => {
    latest.current.onIndexChange?.(e.nativeEvent.position);
    if (userSwiped.current) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  }, []);

  const goTo = useCallback((index: number) => {
    if (latest.current.reducedMotion) pagerRef.current?.setPageWithoutAnimation(index);
    else pagerRef.current?.setPage(index);
  }, []);

  return { pagerRef, position, onPageScroll, onPageScrollStateChanged, onPageSelected, goTo };
}

type TabBarProps = {
  labels: string[];
  position: Animated.AnimatedAddition;
  onPress: (index: number) => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  activeColor: string;
  inactiveColor: string;
  underlineColor: string;
  underlineWidth?: number;
  underlineHeight?: number;
};

export function PagerTabBar({
  labels,
  position,
  onPress,
  style,
  textStyle,
  activeColor,
  inactiveColor,
  underlineColor,
  underlineWidth = 34,
  underlineHeight = 2.5,
}: TabBarProps) {
  const [width, setWidth] = useState(0);
  const tabW = width / labels.length;

  const translateX =
    width > 0
      ? position.interpolate({
          inputRange: labels.map((_, i) => i),
          outputRange: labels.map((_, i) => i * tabW + (tabW - underlineWidth) / 2),
          extrapolate: 'clamp',
        })
      : 0;

  return (
    <View style={style}>
      <View
        style={styles.row}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      >
        {labels.map((label, i) => {
          const activeOpacity = position.interpolate({
            inputRange: [i - 1, i, i + 1],
            outputRange: [0, 1, 0],
            extrapolate: 'clamp',
          });
          const inactiveOpacity = position.interpolate({
            inputRange: [i - 1, i, i + 1],
            outputRange: [1, 0, 1],
            extrapolate: 'clamp',
          });
          return (
            <Pressable
              key={label}
              style={styles.item}
              onPress={() => onPress(i)}
              accessibilityRole="tab"
              accessibilityLabel={label}
            >
              <Animated.Text
                numberOfLines={1}
                style={[textStyle, { color: inactiveColor, opacity: inactiveOpacity }]}
              >
                {label}
              </Animated.Text>
              <Animated.Text
                numberOfLines={1}
                style={[textStyle, styles.overlay, { color: activeColor, opacity: activeOpacity }]}
              >
                {label}
              </Animated.Text>
            </Pressable>
          );
        })}

        {width > 0 && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              bottom: -1,
              left: 0,
              width: underlineWidth,
              height: underlineHeight,
              borderRadius: underlineHeight / 2,
              backgroundColor: underlineColor,
              transform: [{ translateX }],
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    width: '100%',
  },
  item: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    position: 'absolute',
  },
});
