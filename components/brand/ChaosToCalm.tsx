import { StyleProp, View, ViewStyle } from 'react-native';

import { T_FULL } from '@/components/splash/voidIntroMotion';
import { useVoidIntroTimeline, VoidIntroSvg } from '@/components/splash/VoidIntroCanvas';

type Props = {
  width: number;
  onDone?: () => void;
  style?: StyleProp<ViewStyle>;
};

const HERO_VIEWBOX = '110 315 780 370';
const HERO_ASPECT = 780 / 370;

export function ChaosToCalm({ width, onDone, style }: Props) {
  const { refs } = useVoidIntroTimeline(T_FULL, {
    onReducedMotion: onDone,
    onComplete: onDone,
  });

  const height = width / HERO_ASPECT;

  return (
    <View style={[{ width, height }, style]} accessible accessibilityLabel="void logo">
      <VoidIntroSvg width={width} height={height} viewBox={HERO_VIEWBOX} refs={refs} />
    </View>
  );
}
