import React, { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { useSettings } from '@/constants/SettingsStore';
export { PagerTabBar } from './PagerTabBar';

type WebPagerHandle = {
  setPage: (index: number) => void;
  setPageWithoutAnimation: (index: number) => void;
};

type WebPagerProps = {
  style?: StyleProp<ViewStyle>;
  initialPage?: number;
  offscreenPageLimit?: number;
  overScrollMode?: string;
  scrollEnabled?: boolean;
  onPageScroll?: (e: any) => void;
  onPageScrollStateChanged?: (e: any) => void;
  onPageSelected?: (e: { nativeEvent: { position: number } }) => void;
  children: React.ReactNode;
};

export const AnimatedPagerView = forwardRef<WebPagerHandle, WebPagerProps>(
  function WebPagerView({ style, initialPage = 0, onPageSelected, children }, ref) {
    const [activeIndex, setActiveIndex] = useState(initialPage);
    const items = React.Children.toArray(children);

    const select = useCallback(
      (index: number) => {
        const clamped = Math.max(0, Math.min(items.length - 1, index));
        setActiveIndex(clamped);
        onPageSelected?.({ nativeEvent: { position: clamped } });
      },
      [items.length, onPageSelected]
    );

    useImperativeHandle(
      ref,
      () => ({
        setPage: select,
        setPageWithoutAnimation: select,
      }),
      [select]
    );

    return (
      <View style={style}>
        {items.map((child, i) => (
          <View
            key={i}
            style={[styles.webPage, i !== activeIndex && styles.webPageHidden]}
          >
            {child}
          </View>
        ))}
      </View>
    );
  }
);

type Options = {
  onIndexChange?: (index: number) => void;
};

export function usePagerNav({ onIndexChange }: Options = {}) {
  const { reducedMotion } = useSettings();

  const pagerRef = useRef<WebPagerHandle>(null);
  const positionAV = useRef(new Animated.Value(0)).current;
  const offsetAV = useRef(new Animated.Value(0)).current;
  const position = useRef(Animated.add(positionAV, offsetAV)).current;

  const latest = useRef({ onIndexChange, reducedMotion });
  latest.current = { onIndexChange, reducedMotion };

  const onPageScroll = useCallback(() => {}, []);
  const onPageScrollStateChanged = useCallback(() => {}, []);

  const onPageSelected = useCallback(
    (e: { nativeEvent: { position: number } }) => {
      const idx = e.nativeEvent.position;
      positionAV.setValue(idx);
      offsetAV.setValue(0);
      latest.current.onIndexChange?.(idx);
    },
    [positionAV, offsetAV]
  );

  const goTo = useCallback((index: number) => {
    if (latest.current.reducedMotion) pagerRef.current?.setPageWithoutAnimation(index);
    else pagerRef.current?.setPage(index);
  }, []);

  return { pagerRef, position, onPageScroll, onPageScrollStateChanged, onPageSelected, goTo };
}

const styles = StyleSheet.create({
  webPage: {
    flex: 1,
  },
  webPageHidden: {
    display: 'none',
  },
});
