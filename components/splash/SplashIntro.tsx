import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { getSettings } from '@/constants/SettingsStore';
import { T } from './voidIntroMotion';
import { useVoidIntroTimeline, VoidIntroSvg } from './VoidIntroCanvas';

type Props = { onDone: () => void };

export function SplashIntro({ onDone }: Props) {
  const { width, height } = useWindowDimensions();
  const stageSize = Math.min(width, height, 560);
  const fade = useRef(new Animated.Value(1)).current;
  const hint = useRef(new Animated.Value(0)).current;
  const finished = useRef(false);
  const fadeAnim = useRef<Animated.CompositeAnimation | null>(null);
  const hintAnim = useRef<Animated.CompositeAnimation | null>(null);

  const finish = (holdMs: number, fadeMs: number) => {
    if (finished.current) return;
    finished.current = true;
    fadeAnim.current = Animated.sequence([
      Animated.delay(holdMs),
      Animated.timing(fade, { toValue: 0, duration: fadeMs, useNativeDriver: true }),
    ]);
    fadeAnim.current.start(({ finished: ok }) => {
      if (ok) onDone();
    });
  };

  const { refs, paint, stop } = useVoidIntroTimeline(T, {
    onReducedMotion: () => finish(500, 260),
    onComplete: () => finish(280, 340),
  });

  useEffect(() => {
    if (!getSettings().reducedMotion) {
      hintAnim.current = Animated.sequence([
        Animated.delay(1100),
        Animated.timing(hint, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]);
      hintAnim.current.start();
    }
    return () => {
      fadeAnim.current?.stop();
      hintAnim.current?.stop();
    };
  }, []);

  const skip = () => {
    if (finished.current) return;
    stop();
    hintAnim.current?.stop();
    hint.setValue(0);
    paint(T.total);
    finish(220, 280);
  };

  return (
    <Animated.View style={[styles.root, { opacity: fade }]} pointerEvents="auto">
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={skip}
        accessibilityRole="button"
        accessibilityLabel="Skip intro"
      />
      <View style={{ width: stageSize, height: stageSize }} pointerEvents="none">
        <VoidIntroSvg width={stageSize} height={stageSize} viewBox="0 0 1000 1000" refs={refs} />
      </View>
      <Animated.Text style={[styles.hint, { opacity: hint }]} pointerEvents="none">
        Tap to skip
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Palette.obsidianBg,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  hint: {
    position: 'absolute',
    bottom: 56,
    ...font('sans', '500'),
    fontSize: 12.5,
    letterSpacing: 0.6,
    color: Palette.obsidianTextSubtle,
  },
});
