import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { WORDMARK, WORDMARK_VIEWBOX } from './logoPaths';

const LOGO_INK = '#EAD9C4';
const WORDMARK_RATIO = 704 / 308;

type Props = {
  variant?: 'wordmark';
  width?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export function VoidLogo({ width = 160, color = LOGO_INK, style }: Props) {
  const height = width / WORDMARK_RATIO;
  const common = {
    fill: 'none',
    stroke: color,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;

  return (
    <Svg width={width} height={height} viewBox={WORDMARK_VIEWBOX} style={style} accessibilityLabel="void">
      <Path d={WORDMARK.v} {...common} strokeWidth={WORDMARK.stroke} />
      <Path d={WORDMARK.o} {...common} strokeWidth={WORDMARK.stroke} />
      <Path d={WORDMARK.iStem} {...common} strokeWidth={WORDMARK.stroke} />
      <Path d={WORDMARK.iDot} fill={color} />
      <Path d={WORDMARK.d} {...common} strokeWidth={WORDMARK.stroke} />
    </Svg>
  );
}
