import { useCallback, useRef } from 'react';
import { Animated } from 'react-native';
import PagerView from 'react-native-pager-view';
import * as Haptics from 'expo-haptics';

import { useSettings } from '@/constants/SettingsStore';
export { PagerTabBar } from './PagerTabBar';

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
