import { StyleProp, ViewStyle } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import {
  SYMBOL,
  SYMBOL_TRANSFORM,
  SYMBOL_VIEWBOX,
  WORDMARK,
  WORDMARK_VIEWBOX,
} from './logoPaths';

const LOGO_INK = '#EAD9C4';

type VoidLogoVariant = 'wordmark' | 'symbol';

const RATIO: Record<VoidLogoVariant, number> = {
  wordmark: 704 / 308,
  symbol: 1,
};

type Props = {
  variant?: VoidLogoVariant;
  width?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export function VoidLogo({ variant = 'wordmark', width = 160, color = LOGO_INK, style }: Props) {
  const height = width / RATIO[variant];
  const common = {
    fill: 'none',
    stroke: color,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;

  if (variant === 'wordmark') {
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

  return (
    <Svg width={width} height={height} viewBox={SYMBOL_VIEWBOX} style={style} accessibilityLabel="void">
      <G transform={SYMBOL_TRANSFORM}>
        <Path d={SYMBOL.spiral} {...common} strokeWidth={SYMBOL.stroke} />
        <Path d={SYMBOL.tangle} fill={color} />
      </G>
    </Svg>
  );
}
