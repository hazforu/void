import { useCallback, useEffect, useRef } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { getSettings } from '@/constants/SettingsStore';
import { KEYS } from './voidIntroData';
import { frame, INK, IntroTimeline, LINE, toPath } from './voidIntroMotion';

type NativePathRef = {
  setNativeProps?: (props: Record<string, unknown>) => void;
} | null;

type IntroRefs = {
  B: { current: NativePathRef };
  A: { current: NativePathRef };
  v: { current: NativePathRef };
  i: { current: NativePathRef };
  bowl: { current: NativePathRef };
  stem: { current: NativePathRef };
};

function setPathProps(ref: { current: NativePathRef }, props: Record<string, unknown>) {
  const node = ref.current;
  if (!node?.setNativeProps) return;
  node.setNativeProps(Platform.OS === 'web' ? { style: props } : props);
}

export function useVoidIntroTimeline(
  timeline: IntroTimeline,
  options?: {
    autoStart?: boolean;
    onReducedMotion?: () => void;
    onComplete?: () => void;
  }
) {
  const refs: IntroRefs = {
    B: useRef<NativePathRef>(null),
    A: useRef<NativePathRef>(null),
    v: useRef<NativePathRef>(null),
    i: useRef<NativePathRef>(null),
    bowl: useRef<NativePathRef>(null),
    stem: useRef<NativePathRef>(null),
  };
  const clock = useRef(new Animated.Value(0)).current;
  const last = useRef(-1);
  const runRef = useRef<Animated.CompositeAnimation | null>(null);
  const listenerRef = useRef<string | null>(null);
  const onCompleteRef = useRef(options?.onComplete);
  onCompleteRef.current = options?.onComplete;
  const onReducedRef = useRef(options?.onReducedMotion);
  onReducedRef.current = options?.onReducedMotion;

  const paint = useCallback(
    (t: number) => {
      const f = frame(t, KEYS, timeline);
      setPathProps(refs.B, { d: toPath(f.B), strokeWidth: f.wB });
      setPathProps(refs.A, { d: toPath(f.A), strokeWidth: f.wA });
      setPathProps(refs.v, { d: toPath(f.v, false) });
      setPathProps(refs.i, { d: toPath(f.i, false) });
      setPathProps(refs.bowl, { d: toPath(f.bowl, false) });
      setPathProps(refs.stem, { d: toPath(f.stem, false) });
    },
    [timeline]
  );

  const stop = useCallback(() => {
    runRef.current?.stop();
    if (listenerRef.current) {
      clock.removeListener(listenerRef.current);
      listenerRef.current = null;
    }
  }, [clock]);

  useEffect(() => {
    if (options?.autoStart === false) return;
    if (getSettings().reducedMotion) {
      paint(timeline.total);
      onReducedRef.current?.();
      return;
    }

    listenerRef.current = clock.addListener(({ value }) => {
      if (value - last.current < 0.016 && value < timeline.total) return;
      last.current = value;
      paint(value);
    });

    runRef.current = Animated.timing(clock, {
      toValue: timeline.total,
      duration: timeline.total * 1000,
      easing: Easing.linear,
      useNativeDriver: false,
    });
    runRef.current.start(({ finished }) => {
      if (finished) onCompleteRef.current?.();
    });

    return stop;
  }, []);

  return { refs, paint, stop };
}

export function VoidIntroSvg({
  width,
  height,
  viewBox,
  refs,
}: {
  width: number;
  height: number;
  viewBox: string;
  refs: IntroRefs;
}) {
  const common = { fill: 'none', stroke: INK, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={width} height={height} viewBox={viewBox}>
      <Path ref={refs.B as never} {...common} strokeWidth={LINE} />
      <Path ref={refs.A as never} {...common} strokeWidth={LINE} />
      <Path ref={refs.v as never} {...common} strokeWidth={LINE} />
      <Path ref={refs.i as never} {...common} strokeWidth={LINE} />
      <Path ref={refs.bowl as never} {...common} strokeWidth={LINE} />
      <Path ref={refs.stem as never} {...common} strokeWidth={LINE} />
    </Svg>
  );
}
